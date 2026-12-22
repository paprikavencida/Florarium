// Shows any failure on screen, so it can be reported.

function showError(message) {
  let box = document.getElementById('error-box');
  if (!box) {
    box = document.createElement('pre');
    box.id = 'error-box';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'margin:0;padding:12px;white-space:pre-wrap;background:#263B49;color:#EFE6DE';
    document.body.prepend(box);
  }
  box.textContent += `Florarium: ${message}\n`;
}

addEventListener('error', (event) => showError(`${event.message} (line ${event.lineno})`));
addEventListener('unhandledrejection', (event) => showError(event.reason?.message || event.reason));
