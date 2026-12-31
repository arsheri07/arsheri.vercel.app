// runs before the page is drawn, so a saved light setting never flashes dark first
(function () {
  var r = document.documentElement; r.classList.remove('nojs');
  try { if (localStorage.getItem('theme') === 'light') r.dataset.theme = 'light'; } catch (e) { /* storage blocked: stay dark */ }
})();
