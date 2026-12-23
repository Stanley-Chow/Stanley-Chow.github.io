// All posts and example results stay readable when scripting is off.
document.querySelectorAll('[data-switch]').forEach(function (box) {
  const buttons = box.querySelectorAll('[data-option]');
  const group = box.querySelector('[role="group"]');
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
  }
  buttons.forEach(function (button) {
    button.addEventListener('click', function () { select(button); });
  });
  if (group && buttons.length) {
    select(box.querySelector('[aria-pressed="true"]') || buttons[0]);
    group.hidden = false;
  }
});
