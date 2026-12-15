/* Plays the value-based care pictures once, when they come into view. They rest as finished pictures:
   before this runs, without JavaScript, and for visitors who ask for reduced motion (the CSS holds the motion). */
const section = document.querySelector('.vb');
if (section) {
  const seen = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    section.classList.add('is-live');
    seen.disconnect();
  }, { threshold: 0.3 });
  seen.observe(section.querySelector('.vb__pair'));
}
