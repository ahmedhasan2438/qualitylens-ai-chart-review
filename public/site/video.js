/* The care gap story. A poster with one Play button; the browser's own controls take over once it starts.
   Nothing downloads before the visitor asks. The thumbnail in the hero opens the player in a dialog. */
document.querySelectorAll('.story__player').forEach(player => {
  const video = player.querySelector('video');
  const button = player.querySelector('.story__play');
  const start = () => {
    button.hidden = true;
    video.controls = true;
    video.focus();
    video.play().catch(() => {});   // if the browser refuses, its controls are already showing
  };
  button.addEventListener('click', start);

  const dialog = player.closest('dialog');
  if (!dialog) return;
  document.querySelector('[data-story-open]').addEventListener('click', () => { dialog.showModal(); start(); });
  dialog.addEventListener('close', () => video.pause());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });   // the backdrop
  dialog.querySelector('[data-story-close]').addEventListener('click', () => dialog.close());
});
