(() => {
  'use strict';

  const book = document.querySelector('.notebook');
  const tools = book.querySelector('.nb-tools');
  const dialog = book.querySelector('.nb-search');
  const trigger = document.querySelector('[data-search-open]');
  const search = dialog.querySelector('input');
  const message = dialog.querySelector('[role=status]');
  const results = dialog.querySelector('nav');
  const chapters = [...book.querySelectorAll('[data-chapter-link]')];
  const sections = [];
  let indexing;
  let incomplete = false;
  tools.hidden = false;

  // Build the search index only on demand, from this notebook's own pages.
  function indexPage(doc, chapter) {
    const title = chapter.lastChild.textContent;
    let item = {title, heading: title, url: chapter.href, body: ''};
    sections.push(item);
    for (const block of doc.querySelector('.nb-article').children) {
      if (block.id === 'quiz') break;
      if (block.matches('h2[id], h3[id]')) {
        item = {title, heading: block.textContent, url: chapter.href + '#' + block.id, body: ''};
        sections.push(item);
      } else if (!block.matches('.lab, .nb-legacy')) {
        item.body += ' ' + block.textContent.replace(/\s+/g, ' ');
      }
    }
  }

  function showResults() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matches = sections.map(item => {
      const title = item.heading.toLowerCase();
      const detail = (item.title + ' ' + item.body).toLowerCase();
      let rank = 0;
      for (const term of terms) {
        if (title.includes(term)) rank += 3;
        else if (detail.includes(term)) rank++;
        else return null;
      }
      return {item, rank};
    }).filter(Boolean).sort((a,b) => b.rank - a.rank);
    const list = terms.length ? matches.map(match => match.item) : matches.map(match => match.item).filter(item => item.url.indexOf('#') === -1);
    results.replaceChildren();
    for (const item of list) {
      const link = document.createElement('a');
      link.href = item.url;
      if (item.heading !== item.title) {
        const label = document.createElement('small');
        label.textContent = item.title;
        link.append(label);
      }
      link.append(item.heading);
      link.onclick = () => dialog.close();
      results.append(link);
    }
    message.textContent = incomplete ? 'Showing results from the chapters available offline.' : !terms.length ? 'Chapters' :
      list.length ? list.length + (list.length === 1 ? ' result' : ' results') : 'No matches. Try “mutex” or “queue”.';
  }

  async function openSearch() {
    dialog.showModal();
    search.value = '';
    search.focus();
    message.textContent = 'Loading chapters…';
    if (!indexing) {
      indexing = Promise.all(chapters.map(async chapter => {
        if (chapter.hasAttribute('aria-current')) return document;
        try {
          const response = await fetch(chapter.href, {mode: 'same-origin'});
          if (response.ok) return new DOMParser().parseFromString(await response.text(), 'text/html');
        } catch { /* The current page is still searchable offline. */ }
        return null;
      })).then(pages => pages.forEach((doc, i) => {
        if (doc && doc.querySelector('.nb-article')) indexPage(doc, chapters[i]);
        else incomplete = true;
      }));
    }
    await indexing;
    showResults();
  }
  if (typeof dialog.showModal === 'function') {
    trigger.hidden = false;
    trigger.onclick = openSearch;
    if (/mac/i.test(navigator.platform)) trigger.querySelector('kbd').textContent = '⌘ K';
    dialog.querySelector('[data-search-close]').onclick = () => dialog.close();
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    search.addEventListener('input', showResults);
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!dialog.open) openSearch();
        else search.focus();
      }
    });
    dialog.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        dialog.close();
        return;
      }
      if (!results.firstElementChild) return;
      if (e.key === 'Enter' && e.target === search) results.firstElementChild.click();
      if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'ArrowDown') (e.target.closest('a')?.nextElementSibling || results.firstElementChild).focus();
      else (e.target.closest('a')?.previousElementSibling || search).focus();
    });
  }

  // Reuse the original SVG in the viewer so its IDs and references stay unique.
  const viewer = book.querySelector('.nb-viewer');
  if (viewer && typeof viewer.showModal === 'function') {
    const stage = viewer.querySelector('.nb-stage');
    let source, diagram;
    book.querySelectorAll('.lesson-sketch').forEach(figure => {
      const svg = figure.querySelector('svg');
      const zoom = document.createElement('button');
      zoom.type = 'button';
      zoom.className = 'nb-zoom';
      zoom.setAttribute('aria-haspopup', 'dialog');
      zoom.setAttribute('aria-label', 'Enlarge diagram. ' + svg.querySelector('title').textContent);
      zoom.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 6 6M6.5 10h7M10 6.5v7"/></svg>';
      figure.append(zoom);
      zoom.onclick = () => {
        source = figure;
        diagram = svg;
        source.style.height = source.getBoundingClientRect().height + 'px';
        stage.append(diagram);
        viewer.querySelector('p').textContent = source.querySelector('figcaption').innerText;
        viewer.showModal();
        stage.scrollLeft = 0;
      };
      svg.addEventListener('click', () => {
        if (!viewer.open) zoom.click();
      });
    });
    viewer.querySelector('button').onclick = () => viewer.close();
    viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener('close', () => {
      source.prepend(diagram);
      source.style.height = '';
      source.querySelector('button').focus({preventScroll: true});
    });
  }

  // Spoken prose uses a voice already installed on the device. No account
  // or third-party text-to-speech service is required.
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  const speech = window.speechSynthesis;
  const listen = tools.querySelector('[data-narrate]');
  const stop = tools.querySelector('[data-stop]');
  const status = tools.querySelector('[data-speech-status]');
  const blocks = [...book.querySelectorAll('.nb-heading h1, .nb-heading p, .nb-article > :is(h2,h3,p,.nb-note,blockquote,ul,ol)')].filter(node => node.id !== 'quiz');
  let voice, segment, utterance, paused = false;

  function findVoice() {
    voice = speech.getVoices().find(v => v.localService && /^en(-|_)/i.test(v.lang));
    listen.hidden = !voice;
  }
  findVoice();
  speech.addEventListener('voiceschanged', findVoice);

  function setState(label) {
    listen.querySelector('span').textContent = label;
    stop.hidden = label === 'Listen';
  }
  function end() {
    if (utterance) {
      utterance.onend = utterance.onerror = null;
      utterance = null;
      speech.cancel();
      if (speech.paused) speech.resume();
    }
    paused = false;
    setState('Listen');
  }
  function speak() {
    if (segment >= blocks.length) return end();
    const line = blocks[segment].innerText.replaceAll('C++', 'C plus plus');
    utterance = new SpeechSynthesisUtterance(line);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.onend = () => { segment++; speak(); };
    utterance.onerror = () => {
      end();
      status.textContent = 'Read aloud is unavailable on this device.';
      setTimeout(() => { status.textContent = ''; }, 3500);
    };
    speech.speak(utterance);
  }
  listen.onclick = () => {
    if (!utterance) {
      segment = blocks.findIndex(node => node.getBoundingClientRect().bottom > 80);
      if (segment < 0) segment = 0;
      setState('Pause');
      speak();
    } else {
      paused = !paused;
      if (paused) speech.pause();
      else speech.resume();
      setState(paused ? 'Resume' : 'Pause');
    }
  };
  stop.onclick = end;
  tools.querySelector('[data-quiz-link]').addEventListener('click', end);
  window.addEventListener('pagehide', end);
})();
