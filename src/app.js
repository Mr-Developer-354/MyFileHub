// MyFileHub behavior shared by every page.
// 1. Reveal or hide a masked identifier on a profile card.
document.querySelectorAll('.reveal').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var span = btn.parentElement.querySelector('[data-value]');
    if (!span) return;
    var shown = btn.getAttribute('aria-pressed') === 'true';
    span.textContent = shown ? span.dataset.mask : span.dataset.value;
    btn.textContent = shown ? 'Reveal' : 'Hide';
    btn.setAttribute('aria-pressed', String(!shown));
  });
});

// 2. Filter people cards with the search box, if the page has one.
(function () {
  var input = document.getElementById('people-search');
  if (!input) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.pcard'));
  var count = document.getElementById('people-count');
  var empty = document.getElementById('people-empty');
  function apply() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var match = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      card.hidden = !match;
      if (match) shown++;
    });
    if (count) count.textContent = shown + (shown === 1 ? ' person' : ' people');
    if (empty) empty.classList.toggle('show', shown === 0);
  }
  input.addEventListener('input', apply);
  apply();
})();

// 3. Site menu: open and close the page list.
(function () {
  var menu = document.querySelector('[data-menu]');
  if (!menu) return;
  var btn = menu.querySelector('.menu-toggle');
  var panel = menu.querySelector('.menu-panel');
  function setOpen(open) {
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(panel.hidden);
  });
  document.addEventListener('click', function (e) {
    if (!menu.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      btn.focus();
    }
  });
  setOpen(false);
})();
