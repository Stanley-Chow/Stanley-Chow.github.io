(() => {
  'use strict';

  const book = document.querySelector('.notebook');
  if (!book) return;

  function modes(lab, change) {
    const choices = lab.querySelectorAll('[data-mode]');
    choices.forEach(btn => btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-pressed') === 'true') return;
      choices.forEach(choice => choice.setAttribute('aria-pressed', choice === btn));
      change(btn.dataset.mode);
    }));
  }

  function votes(lab) {
    let mode = 'split';
    let history = [];
    const buttons = lab.querySelectorAll('[data-thread]');
    const copies = lab.querySelectorAll('[data-local]');
    const lanes = lab.querySelectorAll('.lane');
    const example = lab.querySelector('[data-example]');
    const back = lab.querySelector('[data-back]');
    const status = lab.querySelector('[role=status]');

    // Replaying the chosen schedule makes undo deterministic.
    function render() {
      let count = 7;
      const read = [null, null];
      const finished = [false, false];
      const atomic = mode === 'atomic';
      const lock = mode === 'mutex';
      const schedule = atomic ? [0, 1] : lock ? [0, 0, 1, 1] : [0, 1, 0, 1];
      const who = i => i ? 'B' : 'A';
      const trace = lab.querySelector('.trace');
      trace.classList.toggle('atomic', atomic);
      lanes.forEach(row => row.querySelectorAll('span').forEach(cell => cell.textContent = ''));
      let note = atomic ? 'Each click adds one in a single step. Pick either thread to start.'
        : lock ? 'The first thread holds the lock from its read until its write.'
        : 'Click A to read 7. Before A writes, give B a turn.';
      history.forEach((i, step) => {
        let label;
        if (atomic) {
          count++;
          finished[i] = true;
          label = '+1 → ' + count;
          note = who(i) + ' added one in a single step. The next increment starts from ' + count + '.';
        } else if (read[i] === null) {
          read[i] = count;
          label = 'Read ' + count;
          if (lock) note = who(i) + ' holds the lock. ' + who(1-i) + (finished[1-i] ? ' is already done.' : ' must wait for the write.');
          else if (read[1-i] === count) note = 'Both threads remember ' + count + '. What will each of them write?';
          else note = who(i) + ' remembers ' + count + '. The shared count is still ' + count + '.';
        } else {
          count = read[i] + 1;
          finished[i] = true;
          label = 'Write ' + count;
          note = who(i) + ' wrote ' + count + '. ' + (read[1-i] !== null
            ? who(1-i) + ' still remembers ' + read[1-i] + '.'
            : (lock ? 'The lock is free. ' : '') + who(1-i) + ' can now read ' + count + '.');
        }
        lanes[i].children[step + 1].textContent = label;
      });

      if (finished.every(Boolean)) {
        if (count === 8) note = 'One vote was lost. Both threads wrote 8. Try A, A, B, B after a reset.';
        else if (atomic) note = 'Both votes counted. Each increment took one step, with no gap for the other thread.';
        else if (lock) note = 'Both votes counted. The lock kept each read and its write together.';
        else note = 'Both votes counted this time. Try letting both threads read before either writes.';
      }
      lab.querySelector('[data-count]').textContent = count;
      buttons.forEach((btn, i) => {
        const blocked = lock && read[1-i] !== null && !finished[1-i];
        const next = finished[i] ? 'Done' : blocked ? 'Waiting' : atomic ? 'Add 1'
          : read[i] === null ? 'Read' : 'Write ' + (read[i] + 1);
        btn.textContent = who(i) + ' · ' + next;
        btn.disabled = finished[i] || blocked;
        copies[i].textContent = atomic ? 'One operation' : lock && read[i] !== null && !finished[i]
          ? 'Lock held · Read ' + read[i] : 'Local copy ' + (read[i] === null ? '—' : read[i]);
      });
      example.textContent = 'Show ' + schedule.map(who).join(', ');
      example.onclick = () => { history = schedule; render(); };
      back.disabled = history.length === 0;
      status.textContent = note;
    }

    modes(lab, value => { mode = value; history = []; render(); });
    buttons.forEach((btn, i) => btn.onclick = () => { history.push(i); render(); });
    back.onclick = () => { history.pop(); render(); };
    lab.querySelector('[data-reset]').onclick = () => { history = []; render(); };
    render();
    lab.hidden = false;
  }

  function queue(lab) {
    const limit = lab.querySelector('select');
    const workers = [...lab.querySelectorAll('.workers li')];
    const add = lab.querySelector('[data-add]');
    const finish = lab.querySelector('[data-finish]');
    let jobs, sent, nextId;

    // At each pause all available workers have already claimed a job.
    function render(event) {
      const active = jobs.slice(0, Number(limit.value));
      const waiting = jobs.slice(workers.length);
      const backlog = waiting.map(job => '#' + job.id).join(', ');
      lab.querySelector('[data-jobs]').textContent = backlog || 'Empty';
      lab.querySelector('[data-sent]').textContent = 'Sent ' + sent;
      lab.querySelector('[data-permits]').textContent = 'Connections in use ' + active.length + ' / ' + limit.value;

      let message = 'Workers sleep until an email arrives. Add four emails, one at a time.';
      workers.forEach((item, i) => {
        const job = jobs.find(j => j.worker === i);
        const sending = active.includes(job);
        item.dataset.state = !job ? 'idle' : sending ? 'busy' : 'waiting';
        item.querySelector('strong').textContent = !job ? 'Waiting for work'
          : sending ? 'Sending #' + job.id : '#' + job.id + ' needs a permit';
      });
      if (event === 'add') {
        const last = jobs[jobs.length - 1];
        message = last.worker === null ? 'Email #' + last.id + ' stays in the queue. Every worker already has a job.'
          : active.includes(last) ? 'Worker ' + (last.worker + 1) + ' took email #' + last.id + ' and acquired a permit.'
          : 'Worker ' + (last.worker + 1) + ' took email #' + last.id + ' out of the queue. It still needs a connection.';
      } else if (event === 'finish') {
        message = 'Email #' + sent + ' finished and returned a permit. ';
        message += !jobs.length ? 'The queue is empty and all three workers are waiting for work.'
          : jobs.length >= Number(limit.value) ? 'The next email in line can use it immediately.'
          : 'There’s a free connection now.';
      }
      add.disabled = jobs.length >= 9;
      if (add.disabled) message += ' This exercise pauses at nine unfinished emails. Finish a send to add another.';
      finish.disabled = jobs.length === 0;
      lab.querySelector('[role=status]').textContent = message;
    }
    function reset() {
      jobs = [];
      sent = 0;
      nextId = 1;
      render();
    }

    add.onclick = () => {
      const free = workers.findIndex((item, i) => !jobs.some(job => job.worker === i));
      jobs.push({ id: nextId++, worker: free === -1 ? null : free });
      render('add');
    };
    finish.onclick = () => {
      const done = jobs.shift();
      sent++;
      const queued = jobs.find(job => job.worker === null);
      if (queued) queued.worker = done.worker;
      render('finish');
    };
    limit.onchange = reset;
    lab.querySelector('[data-reset]').onclick = reset;
    reset();
    lab.hidden = false;
  }

  function snapshot(lab) {
    const next = lab.querySelector('[data-next]');
    const back = lab.querySelector('[data-back]');
    const rows = lab.querySelectorAll('li');
    let step = 0;
    let stable = false;
    function render() {
      const messages = [
        'Four reviews are committed. Start the page load by reading the summary.',
        'The heading says 4 reviews. ' + (stable ? 'This first read also sets the snapshot.' : 'The next query will get a fresh view.'),
        'Review 5 is committed. The database has five, but the server already read 4 for the heading.',
        stable ? 'The review list comes from the same snapshot. It contains four cards.' : 'The list sees the newly committed review. The page now has one more card than the heading promises.',
        'The scores belong to the ' + (stable ? 'four' : 'five') + ' reviews on the page.',
        stable ? 'Four in the heading and four cards. This is what the CarCompare test expects. Reload to see all five.' : 'The heading says four but there are five cards. Switch to One snapshot and compare the third step.',
        'A new page load sees the fifth review from the start. Both numbers are now five.'
      ];
      lab.querySelector('[data-db]').textContent = step >= 2 ? 5 : 4;
      lab.querySelector('[data-total]').textContent = step === 6 ? 5 : step >= 1 ? 4 : '—';
      lab.querySelector('[data-cards]').textContent = step < 3 ? '—' : stable && step < 6 ? 4 : 5;
      rows.forEach((row, i) => {
        row.classList.toggle('complete', step > i);
        row.classList.toggle('now', step === i + 1);
      });
      next.textContent = step === 5 ? 'Reload page' : step === 6 ? 'Start again' : 'Next step →';
      back.disabled = step === 0;
      lab.querySelector('[role=status]').textContent = messages[step];
    }
    modes(lab, mode => { stable = mode === 'snapshot'; step = 0; render(); });
    next.onclick = () => { step = (step + 1) % 7; render(); };
    back.onclick = () => { step--; render(); };
    lab.querySelector('[data-reset]').onclick = () => { step = 0; render(); };
    render();
    lab.hidden = false;
  }

  function handoff(lab) {
    // A single producer may have one blocked submit. The active job
    // does not occupy either waiting place.
    let pending = [];
    let id = 0;
    const submit = lab.querySelector('[data-submit]');
    const finish = lab.querySelector('[data-send]');
    function render(message) {
      const stuck = pending.length === 4;
      lab.querySelector('[data-producer]').textContent = stuck ? 'Blocked on #' + pending[3] : 'Ready';
      lab.querySelector('[data-worker]').textContent = pending.length ? 'Sending #' + pending[0] : 'Asleep';
      lab.querySelector('[data-waiting]').textContent = pending.slice(1, 3).map(n => '#' + n).join(' → ') || 'Empty';
      submit.disabled = stuck;
      finish.disabled = !pending.length;
      lab.querySelector('[role=status]').textContent = message;
    }
    function reset() {
      pending = [];
      id = 0;
      render('Start with an empty queue. Add one email to wake the worker.');
    }
    submit.onclick = () => {
      pending.push(++id);
      render(pending.length === 4 ? 'The queue is full. The producer must wait for a free place before it can submit #' + id + '.'
        : pending.length === 1 ? 'The worker woke up and took #' + id + '. Both waiting places are free.'
        : 'The worker is busy. Email #' + id + ' is waiting in the queue.');
    };
    finish.onclick = () => {
      const done = pending.shift();
      render('Sent #' + done + '. ' + (pending.length === 3
        ? 'The worker took #' + pending[0] + ', freeing a place for #' + pending[2] + '. The producer can continue.'
        : pending.length ? 'The worker took #' + pending[0] + ' from the front of the queue.' : 'The queue is empty. The worker goes back to sleep.'));
    };
    lab.querySelector('[data-reset]').onclick = reset;
    reset();
    lab.hidden = false;
  }

  // Keep bookmarks from the original single-page notebook working.
  function followOldLink() {
    const old = document.getElementById(location.hash.slice(1));
    if (old && old.closest('.nb-legacy')) location.replace(old.href);
  }
  followOldLink();
  window.addEventListener('hashchange', followOldLink);

  const labs = { 'vote-lab': votes, 'queue-lab': queue, 'snapshot-lab': snapshot, 'handoff-lab': handoff };
  book.querySelectorAll('.lab').forEach(lab => labs[lab.id](lab));

  // Reading preferences are local to this browser. All controls also
  // work for a session with storage disabled.
  const preferences = new Map();
  function read(key) {
    if (preferences.has(key)) return preferences.get(key);
    try { return localStorage.getItem('concurrency.' + key); } catch { return null; }
  }
  function save(key, value) {
    preferences.set(key, value);
    try { localStorage.setItem('concurrency.' + key, value); } catch { /* Memory only. */ }
  }

  const snippets = book.querySelectorAll('.nb-code');
  function chooseLanguage(code) {
    snippets.forEach(panel => {
      const select = panel.querySelector('select');
      if (!select) return;
      select.value = code;
      panel.querySelectorAll('[data-code]').forEach(snippet => {
        snippet.hidden = snippet.dataset.code !== code;
        snippet.querySelector('small').hidden = true;
      });
    });
  }
  chooseLanguage(read('language') === 'python' ? 'python' : 'cpp');
  snippets.forEach(panel => {
    const select = panel.querySelector('select');
    if (select) {
      select.parentElement.hidden = false;
      select.onchange = () => {
        const top = panel.getBoundingClientRect().top;
        chooseLanguage(select.value);
        save('language', select.value);
        window.scrollBy(0, panel.getBoundingClientRect().top - top);
      };
    }
    const copy = panel.querySelector('[data-copy]');
    if (!navigator.clipboard) return;
    copy.hidden = false;
    let reset;
    copy.onclick = async () => {
      const code = panel.querySelector('[data-code]:not([hidden]) pre code');
      const status = panel.querySelector('[role=status]');
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.textContent = 'Copied';
        status.textContent = 'Code copied.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        copy.textContent = 'Selected';
        status.textContent = 'Code selected. Use the copy shortcut.';
      }
      clearTimeout(reset);
      reset = setTimeout(() => { copy.textContent = 'Copy'; status.textContent = ''; }, 2000);
    };
  });

  const done = book.querySelector('[data-mark]');
  const chapters = [...book.querySelectorAll('[data-chapter-link]')];
  const total = book.querySelector('[data-finished]');
  function markRead() {
    let count = 0;
    chapters.forEach(a => {
      const finished = read(a.dataset.chapterLink) === 'yes';
      a.classList.toggle('read', finished);
      a.querySelector('span').textContent = finished ? '✓' : '';
      a.setAttribute('aria-label', a.lastChild.textContent + (finished ? ', read' : ''));
      if (finished) count++;
    });
    const active = read(book.dataset.chapter) === 'yes';
    done.textContent = active ? '✓ Read' : 'Mark as read';
    done.setAttribute('aria-pressed', active);
    total.textContent = count + ' of ' + chapters.length + ' read';
    total.hidden = false;
    book.querySelector('[data-read-status]').textContent = total.textContent;
  }
  done.onclick = () => {
    save(book.dataset.chapter, read(book.dataset.chapter) === 'yes' ? 'no' : 'yes');
    markRead();
  };
  done.parentElement.hidden = false;
  markRead();
  window.addEventListener('pageshow', () => {
    chapters.forEach(a => {
      try {
        const stored = localStorage.getItem('concurrency.' + a.dataset.chapterLink);
        if (stored !== null) preferences.set(a.dataset.chapterLink, stored);
      } catch { /* Keep the in-memory state. */ }
    });
    markRead();
  });

  const menu = book.querySelector('.nb-menu');
  menu.hidden = false;
  menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
  const focus = book.querySelector('[data-focus]');
  function toggleFocus(active) {
    book.classList.toggle('nb-focused', active);
    focus.querySelector('span').textContent = active ? 'Exit focus' : 'Focus';
    focus.setAttribute('aria-pressed', active);
  }
  focus.hidden = false;
  focus.onclick = () => toggleFocus(!book.classList.contains('nb-focused'));
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) {
      toggleFocus(false);
      if (menu.getAttribute('aria-expanded') === 'true') {
        menu.setAttribute('aria-expanded', 'false');
        menu.focus();
      }
    }
  });

  const outline = book.querySelector('.nb-outline nav');
  const links = [...outline.querySelectorAll('a')];
  const headings = links.map(a => document.getElementById(a.hash.slice(1)));
  const progress = book.querySelector('progress#chapter-progress');
  const percent = book.querySelector('.nb-meter span');
  progress.parentElement.hidden = false;
  let current;
  function updatePosition() {
    const bottom = book.querySelector('#quiz').getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(1, bottom - window.innerHeight);
    const amount = Math.min(100, Math.max(0, Math.round(window.scrollY / travel * 100)));
    if (progress.value !== amount) {
      progress.value = amount;
      percent.textContent = amount + '%';
    }
    const index = headings.reduce((active, heading, i) =>
      heading && heading.getBoundingClientRect().top <= 148 ? i : active, 0);
    const selected = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 ? links.length - 1 : index;
    if (current === selected) return;
    if (current !== undefined) links[current].removeAttribute('aria-current');
    links[selected].setAttribute('aria-current', 'location');
    current = selected;
    const active = links[selected];
    if (active.offsetTop < outline.scrollTop || active.offsetTop + active.offsetHeight > outline.scrollTop + outline.clientHeight) {
      outline.scrollTop = active.offsetTop - outline.clientHeight / 2;
    }
  }
  window.addEventListener('scroll', updatePosition, {passive: true});
  window.addEventListener('resize', updatePosition);
  if ('ResizeObserver' in window) new ResizeObserver(updatePosition).observe(book);
  updatePosition();
})();
