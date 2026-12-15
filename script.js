// MyFileHub shared behavior: current-page nav highlight and profile reveal buttons.
(function () {
  // Highlight the nav link that points to the page being viewed.
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    if (href.indexOf('#') === -1 && href === here) {
      a.setAttribute('aria-current', 'page');
    } else {
      a.removeAttribute('aria-current');
    }
  });

  // Show or hide a masked identifier (Aadhaar, phone) on a profile card.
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
})();
