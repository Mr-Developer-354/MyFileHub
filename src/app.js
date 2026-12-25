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

/* Details table: edit a row in a popup. Edits are kept in this browser only. */
(function () {
  var table = document.querySelector('.data-table');
  var dlg = document.getElementById('edit-dialog');
  var form = document.getElementById('edit-form');
  if (!table || !dlg || !form || typeof dlg.showModal !== 'function') return;

  var KEY = 'myfilehub-details-v1';
  var STATUS = { active: ['ok', 'Active'], pending: ['warn', 'Pending'], inactive: ['off', 'Inactive'] };
  var tbody = table.tBodies[0];
  var rows = [].slice.call(tbody.rows);
  var current = null;

  var th = document.createElement('th');
  th.scope = 'col';
  var srh = document.createElement('span');
  srh.className = 'sr-only';
  srh.textContent = 'Actions';
  th.appendChild(srh);
  table.tHead.rows[0].appendChild(th);

  rows.forEach(function (tr, i) {
    tr.dataset.index = i;
    var td = document.createElement('td');
    td.className = 'act';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-row';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.textContent = 'Edit';
    var s = document.createElement('span');
    s.className = 'sr-only';
    s.textContent = ' ' + tr.cells[0].textContent;
    btn.appendChild(s);
    td.appendChild(btn);
    tr.appendChild(td);
  });

  function readRow(tr) {
    var c = tr.cells;
    return {
      name: c[0].textContent, role: c[1].textContent, city: c[2].textContent,
      id: c[3].textContent, phone: c[4].textContent, files: c[5].textContent,
      status: tr.dataset.status || 'active'
    };
  }

  function writeRow(tr, v) {
    var c = tr.cells;
    c[0].textContent = v.name;
    c[1].textContent = v.role;
    c[2].textContent = v.city;
    c[3].textContent = v.id;
    c[4].textContent = v.phone;
    c[5].textContent = v.files;
    tr.dataset.status = v.status;
    var st = STATUS[v.status] || STATUS.active;
    var span = c[6].querySelector('.status');
    if (span) { span.className = 'status ' + st[0]; span.textContent = st[1]; }
    var b = tr.querySelector('.btn-row .sr-only');
    if (b) b.textContent = ' ' + v.name;
  }

  function stored() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; }
  }

  function saveRow(i, v) {
    try {
      var d = stored();
      d[i] = v;
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) { /* storage unavailable: the edit still applies for this visit */ }
  }

  function refresh() {
    ['status-filter', 'row-sort'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.dispatchEvent(new Event('change'));
    });
  }

  var d = stored();
  rows.forEach(function (tr, i) { if (d[i]) writeRow(tr, d[i]); });
  if (Object.keys(d).length) refresh();

  tbody.addEventListener('click', function (e) {
    var b = e.target.closest('.btn-row');
    if (!b) return;
    current = b.closest('tr');
    var v = readRow(current);
    form.elements.name.value = v.name;
    form.elements.role.value = v.role;
    form.elements.city.value = v.city;
    form.elements.id.value = v.id;
    form.elements.phone.value = v.phone;
    form.elements.files.value = v.files;
    form.elements.status.value = v.status;
    dlg.showModal();
    form.elements.name.focus();
  });

  dlg.querySelectorAll('[data-close]').forEach(function (btn) {
    btn.addEventListener('click', function () { dlg.close(); });
  });

  dlg.addEventListener('close', function () {
    if (current) { var b = current.querySelector('.btn-row'); if (b) b.focus(); }
    current = null;
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    if (!f.name.value.trim()) { f.name.focus(); return; }
    var v = {
      name: f.name.value.trim(), role: f.role.value.trim(), city: f.city.value.trim(),
      id: f.id.value.trim(), phone: f.phone.value.trim(), files: f.files.value.trim(),
      status: f.status.value
    };
    writeRow(current, v);
    saveRow(+current.dataset.index, v);
    refresh();
    dlg.close();
  });
})();
