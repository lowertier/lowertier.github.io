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
const payload = document.querySelector('ui-segmented-control.payload');
if (packet && payload) {
  const kind = document.querySelector('.b code.kind');
  const applyPayload = (value) => {
    const ethernet = value === 'ethernet';
    packet.querySelector('.frame b').textContent = ethernet ? 'Ethernet frame' : 'IP packet';
    packet.querySelector('.frame span').textContent = ethernet ? 'MAC addresses, optional VLAN tags, payload' : 'IPv4 or IPv6';
    kind.textContent = ethernet ? '16' : '01';
    kind.nextElementSibling.textContent = ethernet ? 'type: Ethernet' : 'type: IP';
  };
  payload.addEventListener('valuechange', (event) => applyPayload(event.detail?.value));
  applyPayload(payload.value);
}

const seg = document.querySelector('ui-segmented-control.seg:not(.payload)');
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

const stages = document.querySelector('ui-segmented-control.stages');
if (stages) {
  const panels = document.querySelectorAll('.figures [data-stage]');
  const show = (value) => {
    if (!value) return;
    if (stages.value !== value) stages.value = value;
    for (const panel of panels) {
      if (panel.dataset.stage === value) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', 'until-found');
    }
    const active = stages.querySelector(`ui-segmented-control-item[value="${value}"]`);
    active?.scrollIntoView({ block: 'nearest', inline: 'center', container: 'nearest' });
  };
  stages.addEventListener('valuechange', (event) => show(event.detail.value));
  for (const panel of panels) {
    panel.addEventListener('beforematch', () => show(panel.dataset.stage));
  }
}
