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

// 4. Details table: filter by status and sort by name.
(function () {
  var table = document.querySelector('.data-table');
  var filter = document.getElementById('status-filter');
  var sort = document.getElementById('row-sort');
  var count = document.getElementById('row-count');
  if (!table || !filter || !sort) return;
  var tbody = table.tBodies[0];
  var original = Array.prototype.slice.call(tbody.rows);
  function apply() {
    var status = filter.value;
    var rows = original.slice();
    if (sort.value === 'name') {
      rows.sort(function (a, b) {
        return a.cells[0].textContent.localeCompare(b.cells[0].textContent);
      });
    }
    var shown = 0;
    rows.forEach(function (row) {
      var match = status === 'all' || row.dataset.status === status;
      row.hidden = !match;
      if (match) shown++;
      tbody.appendChild(row);
    });
    if (count) count.textContent = shown + (shown === 1 ? ' row' : ' rows');
  }
  filter.addEventListener('change', apply);
  sort.addEventListener('change', apply);
})();

// 5. Tabbed panels (Shortcuts page): one tab selects one panel.
document.querySelectorAll('[data-tabs]').forEach(function (root) {
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) { p.hidden = p.id !== tab.getAttribute('aria-controls'); });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t, false); });
    t.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
  });
});
