/* The two films. A poster with one Play button; the browser's own controls take over once it starts.
   Nothing downloads before the visitor asks. A thumbnail opens its player in a dialog:
   data-story-open holds the dialog's id. */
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
  document.querySelector(`[data-story-open="${dialog.id}"]`).addEventListener('click', () => { dialog.showModal(); start(); });
  dialog.addEventListener('close', () => video.pause());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });   // the backdrop
  dialog.querySelector('[data-story-close]').addEventListener('click', () => dialog.close());

  // The browser draws a caption track too small to read on phones, so there the line sits under the picture.
  const line = dialog.querySelector('.story__cue');
  const track = video.textTracks[0];
  if (!line || !track) return;
  const phone = matchMedia('(max-width: 639px)');
  const place = full => {
    const below = phone.matches && full !== true;
    track.mode = below ? 'hidden' : 'showing';
    line.hidden = !below;
  };
  track.addEventListener('cuechange', () => { line.textContent = track.activeCues[0]?.text ?? ''; });
  phone.addEventListener('change', () => place());
  document.addEventListener('fullscreenchange', () => place(document.fullscreenElement === video));
  video.addEventListener('webkitbeginfullscreen', () => place(true));
  video.addEventListener('webkitendfullscreen', () => place());
  place();
});
