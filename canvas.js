const states = [
  { file: '10-portrait-object-map', label: 'Object map', text: 'The figure stays on screen while a list identifies the title, overview, pathway illustrations, callout and footer. The list gives visually similar parts distinct names.' },
  { file: '11-selected-anatomy', label: 'Selected anatomy', text: 'Selecting Pathway panel 1 outlines the digestive-system illustration, opens its appearance inspector and reveals a contextual toolbar. The surrounding figure keeps its position.' },
  { file: '06-pathway-opacity-test', label: 'Opacity test', text: 'At zero opacity, the readout changes and the underlying anatomy remains visible. The test exposes the difference between a selectable overlay and the printed artwork below it.' }
];
const stateButtons = [...document.querySelectorAll('[data-state]')];
for (const button of stateButtons) {
  button.addEventListener('click', () => {
    const selected = states[Number(button.dataset.state)];
    for (const other of stateButtons) other.setAttribute('aria-pressed', String(other === button));
    const image = document.getElementById('segmentImg');
    image.src = 'img/canvas/' + selected.file + '.webp';
    image.alt = selected.label + ' in the GLP-1 workspace';
    document.getElementById('segmentZoom').dataset.view = selected.file;
    document.getElementById('stageLabel').textContent = selected.label;
    document.getElementById('stageText').textContent = selected.text;
  });
}
const comparison = document.getElementById('comparison');
comparison.addEventListener('input', () => {
  comparison.parentElement.style.setProperty('--split', comparison.value + '%');
  comparison.setAttribute('aria-valuetext', comparison.value + ' percent original');
});
const lightbox = document.getElementById('lightbox');
for (const trigger of document.querySelectorAll('[data-view]')) {
  trigger.addEventListener('click', () => {
    const file = trigger.dataset.view;
    const caption = trigger.querySelector('img')?.alt || trigger.textContent.trim();
    const image = document.getElementById('large');
    image.src = 'img/canvas/' + file + '.webp';
    image.alt = caption;
    document.getElementById('dialogLabel').textContent = caption;
    lightbox.showModal();
  });
}
document.getElementById('dismiss').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => {
  if (event.target !== lightbox) return;
  const rect = lightbox.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) lightbox.close();
});
const progress = document.querySelector('.progress');
function updateProgress() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = 'scaleX(' + (distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0) + ')';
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
