import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));

// Exercise the actual configured Pages build command. A Wrangler guard makes the
// regression safe even on a developer machine with saved Cloudflare credentials.
test('the Pages build command produces static assets without attempting another deployment', { timeout: 120_000 }, () => {
  const scratch = mkdtempSync(join(tmpdir(), 'polakapi-pages-build-'));
  const marker = join(scratch, 'deployment-attempt');
  const guard = join(scratch, 'wrangler');
  writeFileSync(guard, `#!/usr/bin/env node\nimport('node:fs').then(fs => { fs.writeFileSync(${JSON.stringify(marker)}, 'attempted'); process.exit(78); });\n`, { mode: 0o755 });
  writeFileSync(join(scratch, 'wrangler.cmd'), '@echo off\r\nnode "%~dp0wrangler" %*\r\n');
  try {
    const { scripts } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    const windows = process.platform === 'win32';
    const run = spawnSync(windows ? 'cmd.exe' : '/bin/sh', windows ? ['/d', '/s', '/c', scripts.deploy] : ['-c', scripts.deploy], {
      cwd: root,
      env: {
        ...process.env,
        PATH: `${scratch}${delimiter}${process.env.PATH ?? ''}`,
        CI: '1',
        CF_PAGES: '1',
        CLOUDFLARE_API_TOKEN: '',
        CLOUDFLARE_ACCOUNT_ID: '',
        WRANGLER_SEND_METRICS: 'false',
      },
      encoding: 'utf8',
      timeout: 110_000,
      maxBuffer: 4 * 1024 * 1024,
    });
    assert.ifError(run.error);
    assert.equal(existsSync(marker), false, 'Pages already publishes the build; the build command must not invoke Wrangler');
    assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`);
    assert.ok(existsSync(join(root, 'dist/index.html')), 'the build must produce the site');
    assert.match(readFileSync(join(root, 'dist/_headers'), 'utf8'), /script-src 'self' 'sha256-/, 'generated CSP must be part of the Pages output');
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
