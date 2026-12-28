(() => {
  'use strict';

  const viewer = document.querySelector('.draw-compare');
  if (!viewer) return;

  const prompts = Array.from(viewer.querySelectorAll('input[name="drawing-prompt"]'));
  const outputs = Array.from(viewer.querySelectorAll('[data-side]')).map(panel => ({
    key: panel.dataset.side,
    model: panel.querySelector('strong').textContent,
    method: panel.querySelector('select'),
    picture: panel.querySelector('img'),
    count: panel.querySelector('[data-bytes]'),
    bar: panel.querySelector('.draw-meter span'),
    download: panel.querySelector('a[download]')
  }));
  const title = viewer.querySelector('[data-prompt]');
  const counter = viewer.querySelector('[data-position]');
  const cue = viewer.querySelector('[data-cue-text]');

  function showSelection() {
    const index = prompts.findIndex(input => input.checked);
    const current = prompts[index];
    const prompt = current.getAttribute('aria-label');
    const images = JSON.parse(current.dataset.images);
    const url = new URL(location.href);
    url.searchParams.set('prompt', current.value);
    counter.textContent = (index + 1) + ' of ' + prompts.length;
    title.textContent = '“' + prompt + '”';
    cue.textContent = current.dataset.cue;

    for (const output of outputs) {
      const { key, model, method, picture, count, bar, download } = output;
      const { src, bytes } = images[method.value];
      const path = viewer.dataset.base + src;
      if (picture.getAttribute('src') !== path) picture.src = path;
      picture.alt = model + ' (' + method.selectedOptions[0].text + ') drawing for “' + prompt + '”';
      count.textContent = bytes.toLocaleString('en-US') + ' bytes';
      bar.style.width = (bytes / 100) + '%';
      download.href = path;
      download.download = 'drawing-' + current.value + '-' + method.value + '.svg';
      download.setAttribute('aria-label', 'Download ' + picture.alt);
      if (method.selectedIndex) url.searchParams.set(key, method.value);
      else url.searchParams.delete(key);
    }
    return url;
  }

  // The link in the address bar always reproduces the current pair.
  function update() {
    history.replaceState(history.state, '', showSelection());
  }

  function restore() {
    const query = new URLSearchParams(location.search);
    const chosen = prompts.find(input => input.value === query.get('prompt'));
    (chosen || prompts[0]).checked = true;
    for (const { method, key } of outputs) {
      method.value = query.get(key);
      if (method.selectedIndex < 0) method.selectedIndex = 0;
    }
    showSelection();
  }

  viewer.addEventListener('change', update);
  for (const arrow of viewer.querySelectorAll('[data-step]')) {
    arrow.addEventListener('click', () => {
      const index = prompts.findIndex(input => input.checked);
      prompts[(index + Number(arrow.dataset.step) + prompts.length) % prompts.length].checked = true;
      update();
    });
  }

  restore();
  viewer.querySelectorAll('[hidden]').forEach(element => { element.hidden = false; });
  window.addEventListener('pageshow', restore);
})();
