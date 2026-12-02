/* Built-in defaults only: custom teacher artwork stays authoritative. */
(function () {
  'use strict';
  if (window.CH_HALL_BOSS_RESTYLE) return;
  const hall = 'class seat job board roll wheel mono pet boss tug auction rank set quest badge plinko pusher claw worldmap apple4 redeem'.split(' ').map(k => 'hall_' + k);
  const bosses = 'slime skull dragon voidk fairyk mirror'.split(' ').map(k => 'boss_' + k);
  const moduleIcons = {'teacher-memos-icon-v1': '#memo-open', 'tic-tac-toe-icon-v1': '#ttt-hall', 'quiet-world-icon': '#qw-hall'};
  const expected = [...hall, ...bosses, ...Object.keys(moduleIcons)];
  let mapping = null, installed = false, error = null, observer = null;
  const loaded = new Set(), requested = new Set(), failed = new Set();
  const originals = {};
  function swapVisible(key, previous) {
    if (typeof DB !== 'undefined' && DB.art && DB.art[key]) return;
    for (const image of document.querySelectorAll('img, svg image')) {
      const attribute = image.tagName.toLowerCase() === 'image' ? 'href' : 'src';
      if (image.getAttribute(attribute) === previous) image.setAttribute(attribute, mapping[key]);
    }
  }
  function request(key) {
    if (requested.has(key)) return;
    requested.add(key);
    const image = new Image();
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) { failed.add(key); return; }
      loaded.add(key);
      if (key in originals) swapVisible(key, originals[key]);
      updateModuleIcons();
    };
    image.onerror = () => failed.add(key);
    image.src = mapping[key];
  }
  function updateModuleIcons() {
    if (!mapping) return;
    for (const [key, selector] of Object.entries(moduleIcons)) {
      const image = document.querySelector(selector + ' img');
      if (!image) continue;
      request(key);
      if (loaded.has(key) && image.src !== mapping[key]) image.src = mapping[key];
    }
  }
  function install() {
    if (!mapping || typeof BASEART === 'undefined' || typeof DB === 'undefined' || !DB || !BASEART.art) return false;
    // External art is loaded asynchronously in the SaaS entry point.
    if (!installed && bosses.some(key => !BASEART.art[key])) return false;
    if (!installed) {
      for (const key of [...hall, ...bosses]) {
        originals[key] = BASEART.art[key];
        // Load only when artOf requests this built-in image. Keep its original
        // until the replacement has loaded, including on network failures.
        Object.defineProperty(BASEART.art, key, {configurable: true, enumerable: true,
          get() { request(key); return loaded.has(key) ? mapping[key] : originals[key]; },
          set(value) { originals[key] = value; }
        });
      }
      installed = true;
      // The initial render may precede this module. Only warm images already
      // present in the document; never fetch all bosses just to open the hall.
      const visible = new Set([...document.querySelectorAll('img, svg image')].map(image => image.getAttribute(image.tagName.toLowerCase() === 'image' ? 'href' : 'src')));
      for (const key of [...hall, ...bosses]) if (visible.has(originals[key]) && !(DB.art && DB.art[key])) request(key);
    }
    updateModuleIcons();
    return true;
  }
  async function apply(data) {
    if (mapping) throw new Error('Hall/BOSS art already configured');
    if (!data || data.version !== 1 || !data.images || Object.keys(data.images).length !== expected.length || expected.some(key => !data.images[key])) throw new Error('Complete 30-image hall/BOSS manifest required');
    const next = {};
    for (const key of expected) {
      const entry = data.images[key];
      if (!entry || !new RegExp('^hall-boss-art-v1/' + key + '\\.png\\?v=[a-f0-9]+$').test(entry.src)) throw new Error('Invalid hall/BOSS image path: ' + key);
      const url = new URL(entry.src, document.baseURI);
      if (url.origin !== location.origin) throw new Error('Hall/BOSS images must share the app origin');
      next[key] = url.href;
    }
    mapping = next;
    if (!observer) {
      observer = new MutationObserver(() => install());
      observer.observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['src']});
    }
    install();
    return {installed, count: expected.length};
  }
  window.CH_HALL_BOSS_RESTYLE = {apply, status: () => ({installed, count: mapping ? expected.length : 0, loaded: [...loaded], failed: [...failed], error})};
  if (window.CH_HALL_BOSS_ART_V1) apply(window.CH_HALL_BOSS_ART_V1).catch(e => {error = String(e.message || e); console.warn('[hall-boss-restyle]', error);});
})();
