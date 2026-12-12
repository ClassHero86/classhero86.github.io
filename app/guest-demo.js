/* getClassHero guest sandbox. Loaded before any application script. */
(function () {
  'use strict';
  const enabled = /\/guest\.html$/.test(location.pathname);
  if (!enabled) return;
  const en = new URLSearchParams(location.search).get('lang') === 'en';
  const t = (zh, english) => en ? english : zh;
  function installInvite(bar, create, style) {
    style.textContent += `
      #chGuestBar.has-invite{padding:0;background:#103d37;position:sticky;top:0;z-index:55}
      #chGuestBar.has-invite>:not(#demo-invite){display:none!important}
      #demo-invite{display:flex;align-items:center;justify-content:center;gap:12px 22px;width:100%;padding:11px 18px;box-sizing:border-box;background:linear-gradient(105deg,#103d37,#176450);color:#fff}
      #demo-invite strong{display:block;font-size:17px;line-height:1.4;color:white}
      #demo-invite small{display:block;font-size:13px;line-height:1.5;color:#d5f3e5;margin-top:2px}
      #demo-invite a,#chGuestBar #demo-invite button{box-sizing:border-box;display:inline-flex;justify-content:center;align-items:center;min-height:42px;border-radius:12px;text-decoration:none;white-space:nowrap;font-weight:800;font-size:15px;cursor:pointer}
      #demo-invite a{background:#ffdc80;color:#18382f;padding:8px 19px;box-shadow:0 3px #c88e2d}
      #chGuestBar #demo-invite button{background:transparent;color:white;border:1px solid #ffffff80;padding:7px 14px}
      #demo-invite a:focus-visible,#chGuestBar #demo-invite button:focus-visible{outline:3px solid white;outline-offset:3px}
      @media(max-width:760px){#demo-invite{display:grid;grid-template-columns:1.5fr 1fr;padding:10px 14px 13px;gap:8px 10px}#demo-invite div{grid-column:1/-1}#demo-invite strong{font-size:16px}#demo-invite small{font-size:12px}#demo-invite a,#chGuestBar #demo-invite button{font-size:14px;white-space:normal;padding:7px;text-align:center}}
    `;
    let used = false, timer = 0, listening = false;
    const overlay = document.getElementById('qw-overlay');
    const mic = document.getElementById('qw-mic-state');
    function dismiss() {
      clearTimeout(timer);
      timer = 0;
      bar.classList.remove('has-invite');
      bar.querySelector('#demo-invite')?.remove();
    }
    function suggest(kind) {
      if (used || timer) return;
      timer = setTimeout(function show() {
        timer = 0;
        if (overlay && !overlay.hidden) return;
        // Whole-class awards and successive clicks can outlast the first chime.
        if (window.CH_AWARD_FEEDBACK?.status().active) {
          timer = setTimeout(show, 150);
          return;
        }
        used = true;
        const panel = document.createElement('aside');
        panel.id = 'demo-invite';
        panel.setAttribute('aria-label', t('免費試用', 'Free trial'));
        panel.innerHTML = '<div role="status"><strong></strong><small></small></div><a></a><button type="button"></button>';
        panel.querySelector('strong').textContent = kind === 'quiet'
          ? t('下次自習，帶全班一起探索秘境', 'Explore Quiet World with your class')
          : t('加分成功！下一次，幫自己班嘅學生加分。', 'Points awarded! Try it with your own class.');
        panel.querySelector('small').textContent = t('免費試用 30 日 · 無須信用卡 · 示範紀錄不會儲存', '30 days free · No card needed · Demo activity is not saved');
        const link = panel.querySelector('a');
        link.textContent = t('免費建立我的班級', 'Create my class free');
        // funnel.js tracks the click. The new tab has its own session, so carry
        // only a recognized campaign source across, never guest data or IDs.
        const signup = new URL(create.href);
        const source = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
        if (['threads', 'instagram', 'tiktok', 'x', 'facebook', 'youtube'].includes(source)) signup.searchParams.set('utm_source', source);
        link.href = signup.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const button = panel.querySelector('button');
        button.textContent = t('繼續試玩', 'Keep exploring');
        button.onclick = dismiss;
        bar.append(panel);
        bar.classList.add('has-invite');
      }, kind === 'award' ? 1250 : 350);
    }
    window.addEventListener('guest:scored', () => suggest('award'));
    window.addEventListener('guest:undo', dismiss);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && bar.classList.contains('has-invite')) dismiss();
    });
    // Quiet World loads before guest startup. Permission and calibration alone don't count.
    if (overlay && mic) {
      new MutationObserver(() => {
        if (!overlay.hidden && /已連接 收音中|偵測到聲音|Connected \| Listening|Sound detected/.test(mic.textContent)) listening = true;
      }).observe(mic, { childList: true, characterData: true, subtree: true });
      new MutationObserver(() => {
        if (!overlay.hidden || !listening) return;
        listening = false;
        suggest('quiet');
      }).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
    }
  }
  // Only the disposable demonstration rearranges seats to suit the screen.
  // A real class, or a teacher's manual demo arrangement, is never overwritten.
  let demoRoomId = null, demoColumns = 0, demoAutoSeats = true;
  // Compare the room each student actually gets. A middle layout avoids the
  // jump from three rows straight to five on near-square classroom screens.
  function preferredDemoColumns(current = 0) {
    const width = Math.max(1, innerWidth - 28);
    const height = Math.max(1, innerHeight - 222);
    const size = columns => Math.min(width / columns - 4, height / Math.ceil(30 / columns) * .52);
    const best = [6, 8, 10].reduce((a, b) => size(b) > size(a) ? b : a);
    return current && size(current) >= size(best) * .96 ? current : best;
  }
  function fitDemoArrangement() {
    if (!demoAutoSeats || !window.CH_GUEST?.enabled || !demoRoomId || typeof S === 'undefined' || !S || S.id !== demoRoomId) return;
    const students = S.students || [];
    if (students.length !== 30 || S.grid?.c !== demoColumns || S.grid?.r !== Math.ceil(30 / demoColumns) ||
        students.some((student, i) => !student.seat || student.seat[0] !== i % demoColumns || student.seat[1] !== Math.floor(i / demoColumns))) {
      demoAutoSeats = false;
      return;
    }
    const columns = preferredDemoColumns(demoColumns);
    if (columns === demoColumns) return;
    S.grid = { c: columns, r: Math.ceil(30 / columns) };
    students.forEach((student, i) => { student.seat = [i % columns, Math.floor(i / columns)]; });
    demoColumns = columns;
    if (document.querySelector('#v-seat.on') && typeof renderSeat === 'function') renderSeat();
  }
  function memoryStorage() {
    const values = new Map();
    return { get length() { return values.size; }, key(i) { return Array.from(values.keys())[i] || null; },
      getItem(k) { return values.has(String(k)) ? values.get(String(k)) : null; },
      setItem(k, v) { values.set(String(k), String(v)); }, removeItem(k) { values.delete(String(k)); }, clear() { values.clear(); } };
  }
  let isolated = false;
  try {
    const local = memoryStorage(), session = memoryStorage();
    Object.defineProperty(window, 'localStorage', { configurable: true, value: local });
    Object.defineProperty(window, 'sessionStorage', { configurable: true, value: session });
    isolated = window.localStorage === local && window.sessionStorage === session;
  } catch (_) {}
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, options = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    const method = String(options.method || input.method || 'GET').toUpperCase();
    if (url.origin !== location.origin || method !== 'GET' || !/\.(json|js|png|webp|jpg|svg|woff2?)(?:$)/i.test(url.pathname)) return Promise.reject(new Error('Guest demo: network write blocked'));
    return originalFetch(input, options);
  };
  try { Object.defineProperty(window, 'indexedDB', {value: undefined}); } catch (_) {}
  navigator.sendBeacon = () => false;
  window.XMLHttpRequest = class { open() {throw new Error('Guest demo: requests disabled');} };
  function ownClass() { window.CH_FUNNEL?.track('signup_click'); location.assign('app.html?lang=' + (en ? 'en' : 'zh') + '&firstLesson=1&auth=signup'); }
  window.CH_GUEST = { enabled: true, isolated, ownClass };
  window.CH = { mode: 'guest', profile: null, api: null, lang: en ? 'en' : 'zh',
    canWrite: () => true, entitlement: () => ({ kind: 'guest', paid: false, write: false }),
    accountPage: ownClass, upgradeCard: ownClass };
  window.CH_GUEST.start = async function () {
    // Release builds place versioned artwork scripts after app-entry.js.
    // Wait for those defaults before assembling the memory-only guest artwork.
    if (document.readyState === 'loading') await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
    if (!isolated) {
      document.body.textContent = t('此瀏覽器無法安全開啟示範。請使用其他瀏覽器，或返回首頁登入。', 'This browser cannot safely open the demo. Please use another browser or sign in from the home page.');
      return;
    }
    window.CH_LESSON_GUIDE = { install() {} };
    window.CH_USAGE = { installHooks() {} };
    window.CH_PRE = function () {
      window.fromLocal = () => null;
      for (const name of ['fileTouch', 'fileStat', 'askLinkOnce', 'fileBoot', 'appBoot', 'appTouch', 'offDeviceCheck', 'queue']) window[name] = function () {};
      window.save = function () { DB.ts = Date.now(); };
      const originalBoot = window.boot;
      window.boot = function () {
        DB = blank(); DB.lang = en ? 'en' : 'zh'; DB.askedFx = true; DB.noRoll = true;
        DB.sound = true; DB.cur = 0;
        S = DB.rooms[0]; S.name = t('冒險示範班（虛構學生）', 'Adventure demo (fictional students)');
        S.demo = true; S.gender = 'mix'; demoColumns = preferredDemoColumns(); demoRoomId = S.id; demoAutoSeats = true; S.grid = { c: demoColumns, r: Math.ceil(30 / demoColumns) }; S.seatOnePage = true; S.flip = false;
        const names = en ? ['Alex','Mia','Leo','Zoe','Kai','Emma','Ryan','Lily','Noah','Ivy','Ben','Amy','Ethan','Chloe','Lucas','Ella','Owen','Grace','Jack','Ruby','Henry','Alice','Theo','Sophie','Max','Lucy','Finn','Eva','Oscar','Nora'] : ['子朗','心晴','樂言','雅琳','宇軒','詠恩','俊熙','芷晴','承希','思穎','柏言','曉彤','梓軒','可欣','皓然','樂瑤','朗熙','凱晴','浩天','子萱','睿謙','雅琪','逸朗','芷柔','俊賢','穎欣','柏熙','曉嵐','奕辰','心怡'];
        const exp = Array.from({ length: LV_T2 - 1 }, (_, i) => need(i + 1)).reduce((a, b) => a + b, 0);
        // The sandbox starts after today's first participation bonus. Real classes
        // retain their normal bonus rules; the first demo click stays predictable.
        S.students = names.map((name, i) => Object.assign(NEWSTU(name), { g: i % 2 ? 'f' : 'm', br: BR[Math.floor(i / 2) % BR.length].id, exp, coins: 100, day: TD(), seat: [i % S.grid.c, Math.floor(i / S.grid.c)] }));
        document.getElementById('DBSTATE').textContent = JSON.stringify(DB);
        return originalBoot.apply(this, arguments);
      };
    };
    window.CH_POST = function () {
      setView('hall');
      // Warm only this demo class, after boot/first paint; share URLs with seats.
      requestAnimationFrame(() => setTimeout(() => {
        const urls = [...new Set(S.students.map(st => artOf(artKey(st))).filter(Boolean))];
        let next = 0;
        const loadNext = () => {
          if (next >= urls.length) return;
          const image = new Image(); image.decoding = 'async'; image.fetchPriority = 'low';
          image.onload = () => { const decoded = image.decode ? image.decode() : Promise.resolve(); decoded.catch(() => {}).finally(loadNext); };
          image.onerror = loadNext;
          image.src = urls[next++];
        };
        for (let n = 0; n < Math.min(4, urls.length); n++) loadNext();
      }, 0));
      const bar = document.createElement('section'); bar.id = 'chGuestBar'; bar.setAttribute('data-notr', '');
      bar.innerHTML = '<strong></strong><span id="chGuestHint" role="status"></span><nav aria-label="Demo activities"><button data-demo="seat"></button><button data-demo="boss"></button><button data-demo="quiet"></button><button data-demo="save" class="primary"></button></nav>';
      bar.querySelector('strong').textContent = t('免登入示範 · 放心試玩', 'Try it freely · No sign-in');
      const hint = bar.querySelector('#chGuestHint');
      hint.textContent = t('體驗資料不會儲存，重新整理後會重設', 'Demo data is not saved and resets when you refresh.');
      const labels = { seat: t('① 試加分', '① Award points'), boss: t('② 挑戰 BOSS', '② Battle a BOSS'), quiet: t('③ 靜音看世界', '③ Quiet World'), save: t('建立並儲存自己的班級 → 登入', 'Create & save my class → Sign in') };
      bar.querySelectorAll('button').forEach(button => {
        const action = button.dataset.demo; button.textContent = labels[action];
        button.onclick = () => {
          if (action === 'save') return ownClass();
          if (typeof closeM === 'function') closeM();
          if (action !== 'quiet') document.getElementById('qw-exit')?.click();
          if (action === 'seat') { setView('seat'); hint.textContent = t('點學生即可加分；也可以在底部選擇其他獎勵。', 'Click a student to award points, or choose another award below.'); }
          if (action === 'boss') { setView('boss'); hint.textContent = t('選擇一個 BOSS 開戰，再點學生發動攻擊。', 'Choose a BOSS to begin, then click students to attack.'); }
          if (action === 'quiet') { document.getElementById('qw-open')?.click(); hint.textContent = t('開啟麥克風後保持安靜，讓秘境朋友現身；聲音不會上傳。', 'Enable the microphone and stay quiet to welcome visitors. Audio stays on this device.'); }
        };
      });
      document.body.prepend(bar);
      const style = document.createElement('style');
      style.textContent = '#chGuestBar{position:relative;z-index:51;background:#173e38;color:#fff7dd;padding:10px 16px;display:flex;gap:8px 16px;align-items:center;flex-wrap:wrap;font:14px/1.5 system-ui}#chGuestBar strong{color:#ffe08a}#chGuestHint{flex:1;min-width:220px}#chGuestBar nav{display:flex;gap:6px;flex-wrap:wrap}#chGuestBar button{border:1px solid #ccdbc1;border-radius:9px;background:#fffbee;color:#203b32;padding:8px 11px;font:inherit;cursor:pointer}#chGuestBar .primary{background:#ffe08a;font-weight:700}#chGuestBar button:focus-visible{outline:3px solid #ffab66;outline-offset:2px}#chGuestBar~header{position:relative!important;top:auto!important}#chLgOpen,#chSync{display:none!important}';
      document.head.appendChild(style);
      const account = document.createElement('a'); account.id = 'chGuestAccount';
      account.href = 'app.html?lang=' + (en ? 'en' : 'zh');
      account.textContent = t('已有帳戶？登入', 'Have an account? Sign in');
      const create = document.createElement('a'); create.id = 'chGuestCreate';
      create.href = 'app.html?lang=' + (en ? 'en' : 'zh') + '&firstLesson=1&auth=signup';
      create.textContent = t('免費建立並儲存自己的班級', 'Create & save my class free');
      bar.appendChild(create);
      bar.appendChild(account);
      style.textContent += '#chGuestAccount{margin-left:auto;color:#ffe08a;white-space:nowrap;font-weight:700}#sync{display:none!important}#chGuestBar nav{display:none}#chGuestBar{position:sticky;top:0}#chGuestBar~#app header{position:relative;top:auto} .chGuestLocked{position:relative}.chGuestLocked:after{content:"' + t('登入解鎖', 'Sign in to unlock') + '";font-size:11px;color:#745633;position:absolute;right:5px;top:5px;background:#fff3d5;border-radius:6px;padding:3px}';
      style.textContent += '#chGuestCreate{display:inline-flex;justify-content:center;align-items:center;min-height:44px;box-sizing:border-box;padding:9px 14px;border-radius:9px;background:#ffe08a;color:#203b32;font-weight:800;text-decoration:none}#chGuestCreate:focus-visible,#chGuestAccount:focus-visible{outline:3px solid #ffab66;outline-offset:3px}@media(max-width:600px){#chGuestBar{position:relative;padding:10px 12px;gap:6px 10px}#chGuestHint{min-width:0;flex-basis:100%;font-size:12px}#chGuestCreate{flex:1 1 100%;text-align:center}#chGuestAccount{font-size:12px;min-height:32px;display:flex;align-items:center}}';
      installInvite(bar, create, style);
      const available = new Set(['hall','class','seat','wheel','board','roll','quiet','quietworld','quiet-world','tictactoe','tic-tac-toe','timer']);
      const explain = () => {
        modal('<h2>' + t('登入後使用完整功能', 'Sign in for the full experience') + '</h2><p>' + t('免登入體驗可試班級加分、座位表、轉盤、黑板及課堂小工具。其他功能需登入，建立自己的班級後使用。', 'Try scoring, seats, the wheel, board and classroom tools. Sign in to create your own class and use other features.') + '</p><p><a class="nb" href="app.html?lang=' + (en ? 'en' : 'zh') + '">' + t('登入／註冊', 'Sign in / Register') + '</a></p><button class="nb" id="chGuestClose">' + t('繼續體驗','Continue demo') + '</button>', () => {document.getElementById('chGuestClose').onclick=closeM;});
      };
      document.addEventListener('click', e => {
        const tile = e.target.closest('[data-hk],nav [data-v]');
        const locked = tile && !available.has(tile.dataset.hk || tile.dataset.v);
        if (locked || e.target.closest('#btnSet,#btnAdd,#roomBtn,#roomSel,#chSync,#chAccount,#tm-open')) {e.preventDefault();e.stopImmediatePropagation();explain();}
      }, true);
      const mark = () => document.querySelectorAll('[data-hk]').forEach(el => {if(!available.has(el.dataset.hk))el.classList.add('chGuestLocked');});
      new MutationObserver(mark).observe(document.getElementById('v-hall'), {childList:true,subtree:true});mark();
      let demoResizeFrame;
      window.addEventListener('resize', () => {
        if (demoResizeFrame) return;
        demoResizeFrame = requestAnimationFrame(() => { demoResizeFrame = 0; fitDemoArrangement(); });
      });
      window.dispatchEvent(new Event('resize'));
      try { dirty = false; fileDirty = false; } catch (_) {}
      window.CH_FUNNEL?.track('guest_ready');
    };
    try {
      const response = await fetch('guest-art.json?v=a257cdabcdfd');
      if (response.ok) {
        const artwork = await response.json();
        // Guest art omits legacy hall/BOSS assets. Seed the same versioned
        // defaults as the signed-in app before its first render.
        artwork.art = artwork.art || {};
        for (const [key, entry] of Object.entries(window.CH_HALL_BOSS_ART_V1?.images || {})) {
          if (/^(hall_|boss_)/.test(key)) artwork.art[key] = new URL(entry.src, document.baseURI).href;
        }
        document.getElementById('ARTDATA').textContent = JSON.stringify(artwork);
      }
    } catch (_) { /* Built-in character artwork remains available. */ }
    document.getElementById('chLoad')?.remove();
    const script = document.createElement('script'); script.textContent = document.getElementById('APPMAIN').textContent;
    const addListener = window.addEventListener;
    window.addEventListener = function (name, fn, options) {
      if (name === 'DOMContentLoaded' || name === 'load') { setTimeout(fn, 0); return; }
      return addListener.call(this, name, fn, options);
    };
    try { document.body.appendChild(script); } finally { window.addEventListener = addListener; }
    const seat = document.getElementById('SEATMODULE');
    if (seat) { const s = document.createElement('script'); s.src = seat.dataset.src; document.body.appendChild(s); }
    window.dispatchEvent(new Event('resize'));
  };
})();
