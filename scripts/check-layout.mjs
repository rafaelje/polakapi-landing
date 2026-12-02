#!/usr/bin/env node
// Browser regression check using Node built-ins and an existing Chromium (no npm dependency).
// Usage and prerequisites: docs/browser-layout-regressions.md
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cache = join(homedir(), '.cache/ms-playwright');
const chrome = process.env.CHROME_BIN || (existsSync(cache)
  ? readdirSync(cache).filter(name => name.startsWith('chromium-')).reverse()
    .map(name => join(cache, name, 'chrome-linux64/chrome')).find(existsSync)
  : undefined);
if (!chrome) throw new Error('Set CHROME_BIN to an existing Chromium executable.');
const out = resolve(process.env.EVIDENCE_DIR || join(tmpdir(), 'polakapi-layout-evidence'));
mkdirSync(out, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'polakapi-layout-chrome-'));
const browser = spawn(chrome, [
  '--headless=new', '--no-sandbox', '--no-first-run', '--disable-gpu',
  '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
let sequence = 0;
let buffer = '';
let stderr = '';
const pending = new Map();
browser.stderr.on('data', data => { stderr += data; });
browser.stdio[4].on('data', data => {
  buffer += data.toString();
  let end;
  while ((end = buffer.indexOf('\0')) !== -1) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    const callback = pending.get(message.id);
    if (!callback) continue;
    pending.delete(message.id);
    if (message.error) callback.reject(new Error(JSON.stringify(message.error)));
    else callback.resolve(message.result);
  }
});
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, { resolve, reject });
    browser.stdio[3].write(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }) + '\0');
  });
}
const timeout = setTimeout(() => {
  console.error('Browser check timed out.', stderr);
  browser.kill('SIGKILL');
  process.exit(2);
}, 90000);
const result = { browser: null, layouts: [], resize: null, verticalResizes: [], failures: [] };
const check = (condition, description) => { if (!condition) result.failures.push(description); };
const sample = `(() => {
  const app = document.querySelector('.app');
  const rect = el => {
    const r = el.getBoundingClientRect(), c = getComputedStyle(el);
    return { top:r.top+scrollY, bottom:r.bottom+scrollY, width:r.width, height:r.height,
      flex:c.flex, f:c.getPropertyValue('--f'), contain:c.contain,
      contentHeight:r.height-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom)-parseFloat(c.borderTopWidth)-parseFloat(c.borderBottomWidth) };
  };
  const panes = [...app.querySelectorAll('.app-pane')].map(rect);
  const notes = rect(app.querySelector('.app-notes'));
  const next = rect(document.querySelector('.hero + section'));
  const rows = [...app.querySelectorAll('[aria-orientation="horizontal"]')].map(el => {
    const a=rect(el.previousElementSibling), b=rect(el.nextElementSibling);
    return { label:el.getAttribute('aria-label'), now:Number(el.getAttribute('aria-valuenow')),
      actual:Math.round(100*a.contentHeight/(a.contentHeight+b.contentHeight)) };
  });
  return { viewport:innerWidth, app:rect(app), hero:rect(document.querySelector('.hero')), notes, next, panes, rows,
    stacked:getComputedStyle(app.querySelector('.app-split')).display==='contents',
    notesGap:notes.top-Math.max(...panes.map(p=>p.bottom)),
    nextGap:next.top-Math.max(notes.bottom,...panes.map(p=>p.bottom)),
    overflow:document.documentElement.scrollWidth-innerWidth,
    columns:[...app.querySelectorAll('.app-split')].map(rect),
    siblings:[...document.querySelectorAll('[data-light]:not(.app-split)')].map(rect) };
})()`;
try {
  result.browser = await send('Browser.getVersion');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const cdp = (method, params) => send(method, params, sessionId);
  await cdp('Page.enable');
  const evaluate = async expression => {
    const value = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (value.exceptionDetails) throw new Error(value.exceptionDetails.exception?.description || value.exceptionDetails.text);
    return value.result.value;
  };
  const screenshot = async name => {
    await evaluate(`scrollTo(0, document.querySelector('.app').getBoundingClientRect().top+scrollY-100)`);
    // Full-page capture hides the scrollbar and can cross this exact container breakpoint.
    const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    writeFileSync(join(out, name), Buffer.from(data, 'base64'));
  };
  const key = async (label, key) => {
    await evaluate(`document.querySelector('[aria-label="${label}"]').focus({preventScroll:true})`);
    const vk = { End: 35, Home: 36, Enter: 13 }[key];
    for (const type of ['rawKeyDown', 'keyUp']) {
      await cdp('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: vk });
    }
    await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  };
  for (const theme of ['light', 'dark']) {
    await cdp('Emulation.setEmulatedMedia', { features: [
      { name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: theme },
    ] });
    for (const width of [390, 620, 625, 630, 635, 640, 780, 1440]) {
      await cdp('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
      await cdp('Page.navigate', { url: process.env.BASE_URL || 'http://127.0.0.1:4329' });
      // Wait for the real page, fonts and separator upgrade, not a mocked DOM.
      for (let attempt = 0; attempt < 100; attempt++) {
        if (await evaluate(`document.readyState==='complete' && !!document.querySelector('.app [role="separator"]')`)) break;
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      await evaluate('document.fonts.ready.then(() => true)');
      await evaluate(`document.documentElement.dataset.theme='${theme}'`);
      await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
      const layout = await evaluate(sample);
      result.layouts.push({ theme, ...layout });
      check(layout.panes.length === 4, `${theme}/${width}: expected four panes`);
      check(layout.notesGap >= -0.1, `${theme}/${width}: panes overlap notes by ${-layout.notesGap}px`);
      check(layout.nextGap >= -0.1, `${theme}/${width}: content overlaps next section by ${-layout.nextGap}px`);
      check(layout.notes.bottom <= layout.app.bottom + 0.1, `${theme}/${width}: notes escape app`);
      check(layout.app.bottom <= layout.hero.bottom + 0.1, `${theme}/${width}: app escapes hero`);
      check(layout.overflow <= 0, `${theme}/${width}: horizontal document overflow`);
      await screenshot(`${theme}-${width}.png`);
      if (width !== 1440) continue;
      const label = 'Resize the left and right terminal panes';
      const before = layout;
      await key(label, 'End');
      const after = await evaluate(sample);
      result.resize ??= { before, after };
      check(after.columns[0].width > before.columns[0].width + 1, `${theme}: End did not resize columns`);
      for (let i = 0; i < before.siblings.length; i++) {
        check(Math.abs(before.siblings[i].height - after.siblings[i].height) <= 0.1,
          `${theme}: unrelated light ${i} height changed ${before.siblings[i].height} -> ${after.siblings[i].height}`);
        check(before.siblings[i].flex === after.siblings[i].flex, `${theme}: unrelated light ${i} flex changed`);
      }
      for (const row of after.rows) {
        check(row.now === row.actual, `${theme}: ${row.label} aria-valuenow=${row.now}, actual=${row.actual}`);
      }
      await screenshot(`${theme}-1440-end.png`);
      await key(label, 'Enter');
      // Each vertical split must also remain independent of its sibling column.
      for (let index = 0; index < before.rows.length; index++) {
        const initial = await evaluate(sample);
        await key(before.rows[index].label, 'End');
        const changed = await evaluate(sample);
        const operated = index * 2;
        check(changed.panes[operated].height > initial.panes[operated].height + 1,
          `${theme}: End did not resize vertical pane ${operated}`);
        const other = index === 0 ? [2, 3] : [0, 1];
        for (const pane of other) check(Math.abs(initial.panes[pane].height-changed.panes[pane].height) <= 0.1,
          `${theme}: vertical resize changed sibling column pane ${pane}`);
        check(changed.rows[index].now === changed.rows[index].actual, `${theme}: vertical resize ARIA mismatch`);
        await key(before.rows[index].label, 'Enter');
        const restored = await evaluate(sample);
        for (const pane of [operated, operated + 1]) {
          check(Math.abs(initial.panes[pane].height-restored.panes[pane].height) <= 0.1,
            `${theme}: Enter did not restore vertical pane ${pane}`);
        }
        result.verticalResizes.push({ theme, label: before.rows[index].label, initial, changed, restored });
      }
    }
  }
  writeFileSync(join(out, 'evidence.json'), JSON.stringify(result, null, 2));
  console.table(result.layouts.map(({ theme, viewport, app, stacked, notesGap, nextGap }) =>
    ({ theme, viewport, container: app.width, appHeight: app.height, stacked, notesGap, nextGap })));
  console.log('Resize before/after pane heights:', result.resize.before.panes.map(p => p.height), result.resize.after.panes.map(p => p.height));
  console.log('Resize before/after pane flex:', result.resize.before.panes.map(p => p.flex), result.resize.after.panes.map(p => p.flex));
  console.log('Resize ARIA before/after:', result.resize.before.rows, result.resize.after.rows);
  console.log(result.failures.length ? result.failures.join('\n') : 'PASS: all layout and independent-resize assertions');
  console.log(`Evidence: ${out}`);
  process.exitCode = result.failures.length ? 1 : 0;
} finally {
  const exited = new Promise(resolve => browser.once('exit', resolve));
  await send('Browser.close');
  await exited;
  clearTimeout(timeout);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
