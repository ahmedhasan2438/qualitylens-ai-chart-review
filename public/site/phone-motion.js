/*
  The design kit holds every UI mock still under 640px. This page wants them to play on phones too,
  as they do on desktop, so once the kit has started a held mock this starts it again as a loop.
  The kit's loop still does the rest: it runs only while on screen and adds its pause button.
  Diagrams do not need this: "phoneLoop": true in their spec is the kit's own switch.
  Off for visitors who ask for reduced motion, and on wider screens.
*/
import ui from './assets/ui/ui.js';

const phone = matchMedia('(max-width: 639px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = ms => new Promise(r => setTimeout(r, ms));

async function play(el) {
  for (let i = 0; i < 100 && !el.__ui; i++) await wait(100);   // system.js starts it, held
  if (!el.__ui || !el.hasAttribute('data-ui-still')) return;
  el.__ui.destroy();
  el.__ui = null;
  el.removeAttribute('data-ui-still');
  await ui.start(el);
}

if (phone.matches && !calm.matches) {
  document.querySelectorAll('[data-ui]').forEach(el => {
    if (el.offsetParent) play(el);                             // not the queue list, hidden on a phone
  });
}
