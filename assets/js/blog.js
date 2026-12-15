// All posts and example results stay readable when scripting is off.
document.querySelectorAll('[data-switch]').forEach(function (box) {
  const buttons = box.querySelectorAll('[data-option]');
  const group = box.querySelector('[role="group"]');
  const cards = box.querySelectorAll('[data-topic]');
  const count = box.querySelector('[data-count]');
  function select(button) {
    const value = button.dataset.option;
    buttons.forEach(function (other) {
      other.setAttribute('aria-pressed', String(other === button));
    });
    box.dataset.active = value;
    box.querySelectorAll('[data-choice]').forEach(function (item) {
      item.hidden = item.dataset.choice !== value;
    });
    box.querySelectorAll('[data-match]').forEach(function (item) {
      item.classList.toggle('is-match', item.dataset.match.split(' ').includes(value));
    });
    if (cards.length) {
      let visible = 0;
      cards.forEach(function (item) {
        item.hidden = value !== 'all' && item.dataset.topic !== value;
        item.classList.remove('post-lead');
        if (!item.hidden) visible++;
      });
      if (visible % 2) box.querySelector('[data-topic]:not([hidden])').classList.add('post-lead');
      count.textContent = visible + (visible === 1 ? ' post' : ' posts');
    }
  }
  buttons.forEach(function (button) {
    button.addEventListener('click', function () { select(button); });
  });
  if (group && buttons.length) {
    select(box.querySelector('[aria-pressed="true"]') || buttons[0]);
    group.hidden = false;
  }
});
