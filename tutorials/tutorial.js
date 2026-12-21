/* Chapter navigation uses exact MP4 chapter start/end times, offline. */
(() => {
  const video = document.querySelector('video');
  const buttons = Array.from(document.querySelectorAll('.scene-button'));
  const status = document.getElementById('scene-status');
  if (!video || !buttons.length) return;
  const mark = () => {
    for (const b of buttons) {
      const active = video.currentTime >= Number(b.dataset.seek)
        && video.currentTime < Number(b.dataset.end);
      if (active) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    }
  };
  video.addEventListener('timeupdate', mark);
  video.addEventListener('loadedmetadata', mark);
  video.addEventListener('seeked', mark);
  for (const b of buttons) {
    b.addEventListener('click', () => {
      const time = Number(b.dataset.seek);
      try {
        video.currentTime = time;
        status.textContent = 'Bagian dipilih: ' + b.querySelector('.scene-clock').textContent;
        const playback = video.play();
        if (playback) playback.catch(() => {
          status.textContent = 'Bagian dipilih. Tekan putar pada video jika diperlukan.';
        });
        video.scrollIntoView({block:'nearest'});
        mark();
      } catch (_) {
        status.textContent = 'Video belum siap. Tunggu pemuatan atau unduh MP4.';
      }
    });
  }
})();
