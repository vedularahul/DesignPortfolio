/* The Canvas case study's script is bound to its own image folder and to
   controls this page does not have, so this page carries its own. Two
   jobs only: open a screenshot full size, and drive the scroll rule in
   the masthead. */

const lightbox = document.getElementById('lightbox');
const large = document.getElementById('large');
const label = document.getElementById('dialogLabel');

for (const trigger of document.querySelectorAll('.zoom')) {
  trigger.addEventListener('click', () => {
    const source = trigger.querySelector('img');
    if (!source || !lightbox) return;
    large.src = source.currentSrc || source.src;
    large.alt = source.alt;
    label.textContent = source.alt;
    lightbox.showModal();
  });
}

document.getElementById('dismiss')?.addEventListener('click', () => lightbox.close());
lightbox?.addEventListener('click', event => {
  if (event.target !== lightbox) return;
  const rect = lightbox.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) lightbox.close();
});

const progress = document.querySelector('.progress');
function updateProgress() {
  if (!progress) return;
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform =
    'scaleX(' + (distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0) + ')';
}
let queued = false;
function queueProgress() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { updateProgress(); queued = false; });
}
addEventListener('scroll', queueProgress, { passive: true });
addEventListener('resize', queueProgress);
addEventListener('load', queueProgress);
updateProgress();
