// MyFileHub: current-page nav highlight, profile reveal buttons and profile search.
(function () {
  // Mark the nav link for the page being viewed.
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(function (a) {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  // Show or hide a masked identifier (Aadhaar or phone) on a profile card.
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

  // Filter profile cards by name, role or city.
  var input = document.getElementById('people-search');
  if (!input) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.pcard'));
  var count = document.getElementById('people-count');
  var empty = document.getElementById('people-empty');
  function applyFilter() {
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
  input.addEventListener('input', applyFilter);
  applyFilter();
})();
