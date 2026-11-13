// Copy controls, packet details, and the mobile documentation menu.

for (const button of document.querySelectorAll('button.copy')) {
  button.addEventListener('click', async () => {
    const text = document.getElementById(button.dataset.copy)?.textContent ?? '';
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
      button.dataset.state = 'done';
    } catch {
      // Clipboard access can be refused; select the text so the reader can copy it.
      const range = document.createRange();
      range.selectNodeContents(document.getElementById(button.dataset.copy));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Selected';
    }
    setTimeout(() => { button.textContent = 'Copy'; delete button.dataset.state; }, 1800);
  });
}

const packet = document.querySelector('.packet');
if (packet) {
  const flag = document.querySelector('.b code.flag');
  for (const button of document.querySelectorAll('.seg button')) {
    button.addEventListener('click', () => {
      const mode = button.dataset.mode;
      packet.dataset.mode = mode;
      for (const other of document.querySelectorAll('.seg button')) other.setAttribute('aria-pressed', String(other === button));
      for (const note of document.querySelectorAll('.wire-note')) note.hidden = note.dataset.for !== mode;
      if (flag) {
        flag.textContent = mode === 'relayed' ? '01' : '00';
        if (mode === 'relayed') flag.dataset.sealed = ''; else delete flag.dataset.sealed;
      }
    });
  }
}

const side = document.querySelector('details.side');
if (side) {
  const narrow = window.matchMedia('(max-width: 900px)');
  side.open = !narrow.matches;
  narrow.addEventListener('change', () => { side.open = !narrow.matches; });
}
