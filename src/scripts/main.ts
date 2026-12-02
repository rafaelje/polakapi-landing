import { initGlazing, resetLights } from './glazing';
import { initLettering } from './lettering';
import { initSessions } from './sessions';

const lettering = initLettering();

const glazing = initGlazing(document, {
  limitsFor(light, axis) {
    return (
      lettering.limitsFor(light) ??
      (axis === 'x' ? { min: 170, max: Number.POSITIVE_INFINITY } : { min: 64, max: Number.POSITIVE_INFINITY })
    );
  },
});

// A layout switch re-composes the rows, so dragged positions are dropped and the words fitted again.
for (const query of ['(max-width: 74.99rem)', '(max-width: 38.74rem)']) {
  window.matchMedia(query).addEventListener('change', () => {
    for (const group of document.querySelectorAll('[data-glazing]')) resetLights(group);
    lettering.refit();
    glazing.refresh();
  });
}

const startedAt = performance.now();
const hero = document.querySelector('.lettering--hero');

void lettering.ready.then(() => {
  glazing.refresh();
  // The opening move: the mullions settle into place once, if the visitor is still at the top.
  if (hero && performance.now() - startedAt < 2500 && window.scrollY < 40 && !document.hidden) {
    glazing.settle(hero);
  }
});

initSessions();

// The section menu is a native popover; choosing a link should also put it away.
const sections = document.getElementById('sections');
sections?.addEventListener('click', (event) => {
  if (!(event.target instanceof Element) || !event.target.closest('a')) return;
  try {
    if (sections.matches(':popover-open')) sections.hidePopover();
  } catch {
    // No popover support: the links are laid out in the page and there is nothing to close.
  }
});
