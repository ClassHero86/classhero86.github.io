// A direct link to a closed <details> only scrolls to its summary in some browsers.
(() => {
  const section = document.getElementById('school-sharing');
  if (!section) return;
  function showSharing() {
    if (location.hash === '#school-sharing') section.open = true;
  }
  window.addEventListener('hashchange', showSharing);
  document.querySelector('.path-school a')?.addEventListener('click', () => { section.open = true; });
  showSharing();
})();
