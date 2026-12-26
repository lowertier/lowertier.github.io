// Theme segmented control, copy buttons, packet details, and mobile docs sidebar (@ui-sdk/web).

const themeControl = document.querySelector('ui-segmented-control.theme');
if (themeControl && window.__lowertierTheme) {
  window.__lowertierTheme.subscribe((theme) => {
    if (themeControl.value !== theme) themeControl.value = theme;
  });
  themeControl.addEventListener('valuechange', (event) => {
    const next = event.detail?.value;
    if (next) window.__lowertierTheme.set(next);
  });
}

for (const button of document.querySelectorAll('button.copy')) {
  button.addEventListener('click', async () => {
    const target = document.getElementById(button.dataset.copy);
    const text = target?.textContent ?? '';
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
      button.dataset.state = 'done';
    } catch {
      // Clipboard access can be refused; select the text so the reader can copy it.
      if (target) {
        const range = document.createRange();
        range.selectNodeContents(target);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      button.textContent = 'Selected';
    }
    setTimeout(() => {
      button.textContent = 'Copy';
      delete button.dataset.state;
    }, 1800);
  });
}

const packet = document.querySelector('.packet');
const seg = document.querySelector('ui-segmented-control.seg');
if (packet && seg) {
  const flag = document.querySelector('.b code.flag');
  const applyMode = (mode) => {
    if (!mode) return;
    packet.dataset.mode = mode;
    for (const note of document.querySelectorAll('.wire-note')) {
      note.hidden = note.dataset.for !== mode;
    }
    if (flag) {
      flag.textContent = mode === 'relayed' ? '01' : '00';
      if (mode === 'relayed') flag.dataset.sealed = '';
      else delete flag.dataset.sealed;
    }
  };
  seg.addEventListener('valuechange', (event) => applyMode(event.detail?.value));
  applyMode(seg.value || 'direct');
}

const side = document.querySelector('ui-collapsible.side');
if (side) {
  const narrow = window.matchMedia('(max-width: 900px)');
  const sync = () => {
    side.open = !narrow.matches;
  };
  sync();
  narrow.addEventListener('change', sync);
}
