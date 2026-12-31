// Shared by every page: the light/dark button.
(function () {
  var html = document.documentElement;
  html.classList.add('js');
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-theme-toggle]')) return;
    var t = html.dataset.theme === 'dark' ? 'light' : 'dark';
    html.dataset.theme = t;
    document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#262c3a' : '#ffaa33';
    try { localStorage.setItem('pref-theme', t); } catch (err) {}
  });
})();
