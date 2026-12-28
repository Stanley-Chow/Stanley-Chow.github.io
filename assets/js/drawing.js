(() => {
  'use strict';

  const viewer = document.querySelector('.draw-compare');
  if (!viewer) return;
  const picker = viewer.querySelector('.draw-picker');
  const prompts = Array.from(picker.querySelectorAll('input[name="drawing-prompt"]'));
  const outputs = Array.from(viewer.querySelectorAll('[data-side]')).map(panel => ({
    key: panel.dataset.side,
    model: panel.querySelector('strong').textContent,
    method: panel.querySelector('select'),
    picture: panel.querySelector('img'),
    wait: panel.querySelector('.draw-wait'),
    count: panel.querySelector('[data-bytes]'),
    bar: panel.querySelector('.draw-meter span'),
    download: panel.querySelector('a[download]')
  }));
  const title = viewer.querySelector('[data-prompt]');
  const counter = viewer.querySelector('[data-position]');
  const cue = viewer.querySelector('[data-cue-text]');
  const panels = viewer.querySelector('.draw-outputs');
  const arrows = viewer.querySelectorAll('[data-step]');
  const modes = viewer.querySelector('.draw-modes');
  const form = viewer.querySelector('.draw-form');
  const writing = () => form && !form.hidden;
  const selected = () => prompts.findIndex(input => input.checked);
  let live;

  function showOutput(output, image, prompt, id) {
    const {model, method, picture, wait, count, bar, download} = output;
    if (wait) wait.hidden = !!image;
    picture.hidden = count.parentElement.hidden = bar.parentElement.hidden = !image;
    if (!image) {
      picture.removeAttribute('src');
      download.removeAttribute('href');
      wait.textContent = live.pending ? (output.key === 'llm' ? 'Planning the scene…' : 'Drawing and tracing…') : 'No drawing available';
      return;
    }
    const path = id === 'custom' ? image.src : viewer.dataset.base + image.src;
    if (picture.getAttribute('src') !== path) picture.src = path;
    picture.alt = model + ' (' + method.selectedOptions[0].text + ') drawing for “' + prompt + '”';
    count.textContent = image.bytes.toLocaleString('en-US') + ' bytes';
    bar.style.width = (image.bytes / 100) + '%';
    download.href = path;
    download.download = 'drawing-' + id + '-' + method.value + '.svg';
    download.setAttribute('aria-label', 'Download ' + picture.alt);
  }

  function showExample(saveLink) {
    const index = selected();
    const current = prompts[index];
    const prompt = current.getAttribute('aria-label');
    const images = JSON.parse(current.dataset.images);
    const url = new URL(location.href);
    url.searchParams.set('prompt', current.value);
    counter.textContent = (index + 1) + ' of ' + prompts.length;
    title.textContent = '“' + prompt + '”';
    cue.textContent = current.dataset.cue;
    for (const output of outputs) {
      const { key, method } = output;
      showOutput(output, images[method.value], prompt, current.value);
      if (method.selectedIndex) url.searchParams.set(key, method.value);
      else url.searchParams.delete(key);
    }
    if (saveLink) history.replaceState(history.state, '', url);
  }

  // Only saved examples have reproducible links. Never put a visitor's words in the URL.
  function restoreExample() {
    const query = new URLSearchParams(location.search);
    const chosen = prompts.find(input => input.value === query.get('prompt'));
    (chosen || prompts[0]).checked = true;
    for (const {method, key} of outputs) {
      method.disabled = false;
      for (const option of method.options) option.disabled = false;
      method.value = query.get(key);
      if (method.selectedIndex < 0) method.selectedIndex = 0;
    }
    showExample(false);
  }

  function showLive() {
    const visible = live && (live.pending || Object.keys(live.images).length > 0);
    title.parentElement.hidden = panels.hidden = !visible;
    cue.hidden = !visible || !live.subject || live.choices.llm !== 'qwen';
    if (!visible) return;
    title.textContent = '“' + live.prompt + '”';
    cue.textContent = 'Qwen picked “' + live.subject + '” as its main subject. Its drawing library is limited, so check that choice against your description.';
    for (const output of outputs) {
      const {method, key} = output;
      for (const option of method.options) option.disabled = !live.images[option.value];
      const first = Array.from(method.options).find(option => !option.disabled);
      method.disabled = !first;
      method.value = live.images[live.choices[key]] ? live.choices[key] : (first || method.options[0]).value;
      showOutput(output, live.images[method.value], live.prompt, 'custom');
    }
  }

  function switchView(custom) {
    if (form) {
      form.hidden = !custom;
      modes.hidden = false;
      modes.querySelectorAll('button').forEach(button => {
        button.setAttribute('aria-pressed', String((button.dataset.source === 'write') === custom));
      });
    }
    picker.hidden = counter.hidden = custom;
    arrows.forEach(button => { button.hidden = custom; });
    if (custom) {
      showLive();
      form.querySelector('input').focus();
    } else {
      title.parentElement.hidden = panels.hidden = cue.hidden = false;
      restoreExample();
    }
  }

  picker.addEventListener('change', () => showExample(true));
  for (const output of outputs) {
    output.method.hidden = false;
    output.method.addEventListener('change', () => {
      if (!writing()) return showExample(true);
      live.choices[output.key] = output.method.value;
      showLive();
    });
  }
  for (const arrow of arrows) {
    arrow.addEventListener('click', () => {
      const index = (selected() + Number(arrow.dataset.step) + prompts.length) % prompts.length;
      prompts[index].checked = true;
      showExample(true);
    });
  }
  switchView(!!form && new URLSearchParams(location.search).get('mode') === 'write');
  window.addEventListener('pageshow', () => {
    if (writing()) showLive();
    else restoreExample();
  });
  if (!form) return;

  const field = form.querySelector('input');
  const submit = form.querySelector('[type=submit]');
  const status = form.querySelector('[role=status]');
  const elapsed = form.querySelector('[data-elapsed]');
  const ideas = form.querySelector('.draw-suggestion');
  const methods = outputs.flatMap(({method}) => Array.from(method.options, o => o.value));

  modes.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      const custom = button.dataset.source === 'write';
      const url = new URL(location.href);
      if (custom) url.searchParams.set('mode', 'write');
      else url.searchParams.delete('mode');
      history.replaceState(history.state, '', url);
      switchView(custom);
    });
  });
  for (const idea of form.querySelectorAll('[data-idea]')) {
    idea.addEventListener('click', () => {
      field.value = idea.textContent;
      field.focus();
    });
  }

  async function receive(response) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, {stream: true});
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        const event = JSON.parse(line);
        if (event.done) return;
        if (!methods.includes(event.method) || live.images[event.method]) continue;
        // The server validates its restricted SVG dialect. Treat results as images, never page markup.
        const file = new Blob([event.svg], {type: 'image/svg+xml'});
        if (file.size > 10000 || !file.size) continue;
        live.images[event.method] = {src: URL.createObjectURL(file), bytes: file.size};
        if (event.subject) live.subject = event.subject;
        status.textContent = Object.keys(live.images).length + ' of ' + methods.length + ' drawings ready';
        if (writing()) showLive();
      }
    }
    throw new Error('Incomplete response');
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (live && live.pending) return;
    const prompt = field.value.trim().replace(/ +/g, ' ');
    const invalid = 'Use an English description of up to 160 characters with simple punctuation.';
    if (!/[a-z]/i.test(prompt) || !/^[a-z0-9 ,.'’"!?()+&:/-]{1,160}$/i.test(prompt)) {
      status.textContent = invalid;
      field.focus();
      return;
    }
    if (live) Object.values(live.images).forEach(image => URL.revokeObjectURL(image.src));
    live = {prompt, started: Date.now(), pending: true, images: {}, choices: {llm: 'qwen', trace: 'refined'}};
    field.readOnly = submit.disabled = ideas.hidden = true;
    showLive();
    status.textContent = 'Both models are drawing…';
    const tick = setInterval(() => {
      elapsed.textContent = ' · ' + Math.floor((Date.now() - live.started) / 1000) + 's';
    }, 1000);
    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 270000);
    try {
      const response = await fetch(form.dataset.api, {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({prompt}),
        signal: request.signal, credentials: 'omit', referrerPolicy: 'no-referrer'
      });
      if (response.status === 400) status.textContent = invalid;
      else if (response.status === 429) status.textContent = 'Both models are busy with another drawing. Please try again in a minute.';
      else {
        if (!response.ok) throw new Error('Drawing service unavailable');
        await receive(response);
        const n = Object.keys(live.images).length;
        const seconds = Math.ceil((Date.now() - live.started) / 1000);
        status.textContent = n === methods.length ? 'All five drawings ready in ' + seconds + 's. Switch methods below.'
          : n + ' of 5 drawings ready. Some methods failed. Try a simpler prompt.';
      }
    } catch {
      status.textContent = 'Couldn’t finish the comparison. Try again or browse the saved examples.';
    } finally {
      clearInterval(tick);
      clearTimeout(timeout);
      elapsed.textContent = '';
      live.pending = field.readOnly = submit.disabled = false;
      ideas.hidden = !!Object.keys(live.images).length;
      if (writing()) showLive();
    }
  });
})();
