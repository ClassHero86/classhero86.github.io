/* ClassHero | Projector seating | 2026-12-14 */
/* getClassHero guest sandbox. Loaded before any application script. */
(function () {
  'use strict';
  const enabled = /\/guest\.html$/.test(location.pathname);
  if (!enabled) return;
  const artURL = document.currentScript?.dataset.art || 'guest-art.json';
  const en = new URLSearchParams(location.search).get('lang') === 'en';
  const t = (zh, english) => en ? english : zh;
  let demo, mine, initialIds, evolveAt;
  // Only the explicit consent action can write a draft. The rest of the app
  // (including its existing autosave paths) still sees the memory-only store.
  const key = 'ch_guest_class_v1';
  let device;
  try { device = window.localStorage; } catch { /* Consent reports blocked storage. */ }
  const classStorage = {
    read: () => device.getItem(key),
    write: text => device.setItem(key, text),
    clear: () => device.removeItem(key)
  };
  function signIn(signup) {
    const url = new URL('app.html', location.href);
    url.searchParams.set('lang', en ? 'en' : 'zh');
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get('dev') === '1') {
      url.searchParams.set('dev', '1');
    }
    if (signup) {
      url.searchParams.set('auth', 'signup');
      window.CH_FUNNEL?.track('signup_click');
    }
    const source = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
    if (['threads','instagram','tiktok','x','facebook','youtube'].includes(source)) url.searchParams.set('utm_source', source);
    location.assign(url.href);
  }
  function isMine(room) {
    return !!mine && room === mine && room !== demo && room.id !== demoRoomId &&
      room.students.length === initialIds.length && room.students.every((s, i) => s.id === initialIds[i]);
  }
  function ownClass() {
    if (mine) {
      if (isMine(mine)) window.CHTransfer.consent(mine);
      else alert(t('名單已修改。請還原編號名單後再試。', 'The roster changed. Restore the original numbered roster and try again.'));
    } else document.getElementById('chGuestStart')?.focus();
  }
  function installBar() {
    demo = S;
    const style = document.createElement('style');
    style.textContent = `
      #chGuestBar{position:sticky;top:0;z-index:51;display:flex;align-items:center;justify-content:center;
        flex-wrap:wrap;gap:6px 16px;padding:9px 16px 11px;background:#103d37;color:#fffbee;font:14px/1.4 system-ui,sans-serif}
      #chGuestBar [hidden]{display:none!important}
      #chGuestBar strong{color:#ffe08a;font-size:16px}
      #chGuestBar .chGuestInfo{margin-right:auto;min-width:0}
      #chGuestBar #chGuestHint{display:block;color:#dbf4eb;font-size:13px}
      #chGuestBar .chGuestActions,#chGuestBar label{display:flex;gap:8px;align-items:center}
      #chGuestBar button,#chGuestBar select{font:700 14px/1.35 system-ui,sans-serif;cursor:pointer;min-height:42px;
        padding:7px 12px;border-radius:11px;color:#fffbee;background:transparent;border:1px solid #abd4c7}
      #chGuestBar label{white-space:nowrap}
      #chGuestBar select{color:#18382f;background:#fffbee;font-size:16px;padding:4px 6px;width:auto;min-width:64px}
      #chGuestBar button.primary{background:#ffdc80;color:#18382f;box-shadow:0 3px #c88e2d;border-color:transparent}
      #chGuestBar button.text{border-color:transparent;text-decoration:underline;padding-inline:5px}
      #chGuestBar :focus-visible{outline:3px solid #ffa96b;outline-offset:2px}
      #chGuestBar~header,#chGuestBar~#app header{position:relative!important;top:auto!important}
      #chLgOpen,#chSync,#sync{display:none!important}
      /* Guests work with numbers. The name editor and roster removal belong
         to the signed-in class, where the teacher can manage the real roster. */
      #modal :is(#dRen,#dRenEn,#dDel,#dRmv){display:none!important}
      .chGuestLocked{position:relative}.chGuestLocked:after{content:"${t('登入解鎖','Sign in to unlock')}";
        font-size:11px;color:#745633;position:absolute;right:5px;top:5px;background:#fff3d5;border-radius:6px;padding:3px}
      @media(max-width:860px){
        #chGuestBar{position:relative;display:grid;grid-template-columns:1fr auto;gap:6px 8px;padding:7px 10px 10px}
        #chGuestBar strong{font-size:15px}#chGuestBar #chGuestHint{font-size:12px}
        #chGuestBar .chGuestActions{grid-column:1/-1;gap:6px;flex-wrap:wrap}
        #chGuestBar .primary{flex:auto}
        #chGuestBar button{font-size:13px;padding:7px 9px}
        #chGuestBar label{font-size:13px;gap:5px}
      }
    `;
    document.head.append(style);
    const bar = document.createElement('section');
    bar.id = 'chGuestBar';
    bar.setAttribute('data-notr','');
    bar.innerHTML = `
      <div class="chGuestInfo"><strong></strong><span id="chGuestHint" role="status"></span></div>
      <button id="chGuestEvolve"></button>
      <button id="chGuestSignup" class="primary" hidden></button>
      <div class="chGuestActions">
        <label><span></span><select id="chGuestCount"></select></label>
        <button id="chGuestStart" class="primary"></button>
        <button id="chGuestAccount" class="text"></button>
      </div>`;
    document.body.prepend(bar);
    const title = bar.querySelector('strong'), hint = bar.querySelector('#chGuestHint');
    const label = bar.querySelector('label'), count = bar.querySelector('select');
    const evolve = bar.querySelector('#chGuestEvolve');
    const start = bar.querySelector('#chGuestStart'), account = bar.querySelector('#chGuestAccount');
    label.querySelector('span').textContent = t('學生人數', 'Students');
    for (let i = 1; i <= 60; i++) count.add(new Option(String(i), String(i), i === 32, i === 32));
    let demoScored = false;
    const signup = bar.querySelector('#chGuestSignup');
    signup.textContent = t('免費註冊', 'Sign up free');
    signup.onclick = () => signIn(true);
    function paint() {
      const own = S === mine;
      // Keep the existing toolbar and recalculate on scoring, undo and room changes.
      const scored = own && mine.students.some(st => st.exp > 0);
      title.textContent = scored ? t('加分成功！想下次接著用？', 'Points awarded! Keep this class?')
        : own ? t('試試第一次加分', 'Try your first award') : t('免登入示範班', 'Demo class · No sign-in');
      hint.textContent = scored
        ? t('先點「免費儲存班級」同意暫存，24 小時內用同一瀏覽器登入或註冊，確認匯入。', 'Tap Save for free and agree to save a draft. Sign in or sign up in this browser within 24 hours and confirm import.')
        : own ? t('點一個編號加分。離開前記得儲存班級。', 'Tap a student number to award points. Save before leaving.')
        : mine ? t('示範分數不會加入你的班級。', 'Demo points stay in this class.')
        : demoScored ? t('註冊後，一個班級永久免費。示範分數不會保留。', 'One class free forever. Demo points are not saved.')
        : t('點「加分看進化」，或選人數建立自己的班級。', 'Try Award & evolve or pick a class size to start.');
      if (!mine && demoScored) title.textContent = t('已體驗加分', 'You tried awarding points');
      signup.hidden = !!mine || !demoScored;
      evolve.classList.toggle('primary', !mine && !demoScored);
      start.classList.toggle('primary', !!mine);
      label.hidden = !!mine;
      start.textContent = mine ? t('免費儲存班級', 'Save for free') : t('建立我的班級', 'Start my class');
      account.textContent = !mine ? t('登入', 'Sign in') : own ? t('試玩示範班', 'Try demo') : t('返回我的班級', 'My class');
      evolve.hidden = own || demo.students[0].exp >= evolveAt;
      evolve.textContent = t('加分看進化', 'Award & evolve');
    }
    function switchRoom(room) {
      if (typeof closeM === 'function') closeM();
      if (typeof toastClear === 'function') toastClear();
      setView('hall');
      // Reuse the native room switch so selections and pending actions reset.
      const selector = document.getElementById('roomSel');
      selector.value = String(DB.rooms.indexOf(room));
      selector.onchange();
      if (room === mine) setView('class');
      paint();
      window.scrollTo(0, 0);
      window.dispatchEvent(new Event('resize'));
    }
    function readyToSwitch() {
      if ((typeof cwBusy !== 'undefined' && cwBusy) || (typeof cwSw !== 'undefined' && cwSw) ||
          (typeof moBusy !== 'undefined' && moBusy) || (typeof gBusy !== 'undefined' && gBusy)) {
        hint.textContent = t('請先完成這回合。', 'Finish this round first.');
        return false;
      }
      return true;
    }
    start.onclick = () => {
      if (!readyToSwitch()) return;
      if (mine) return ownClass();
      const n = Number(count.value);
      if (!Number.isInteger(n) || n < 1 || n > 60) return;
      const skeleton = window.CHTransfer.roster({id: window.CHTransfer.id(), students: Array.from({length: n}, (_, i) =>
        ({hue: i * 137 % 360, g: i % 2 ? 'f' : 'm'}))}, []);
      mine = Object.assign(blank().rooms[0], skeleton);
      mine.students = skeleton.students.map(s => Object.assign(NEWSTU(s.name), s));
      initialIds = mine.students.map(s => s.id);
      DB.rooms.push(mine);
      switchRoom(mine);
      window.CHJourney?.event?.('guest_class_created');
    };
    account.onclick = () => {
      if (!mine) return signIn(false);
      if (readyToSwitch()) switchRoom(S === mine ? demo : mine);
    };
    evolve.onclick = () => {
      const st = demo.students[0];
      if (S !== demo || st.exp >= evolveAt || !readyToSwitch()) return;
      setView('class');
      const card = Array.from(document.querySelectorAll('#v-class .card')).find(el => el.__st === st);
      award(st, Math.max(1, evolveAt - st.exp), card);
      render();
      paint();
    };
    window.addEventListener('guest:scored', () => {
      if (S === demo && !mine) demoScored = true;
      paint();
    });
    window.addEventListener('guest:undo', () => requestAnimationFrame(paint));
    const quiet = document.getElementById('qw-overlay');
    if (quiet) new MutationObserver(() => {
      if (quiet.hidden && !mine && !demoScored) hint.textContent = t('下次自習，帶自己的班級一起探索秘境。', 'Explore Quiet World with your own class next time.');
    }).observe(quiet, {attributes: true, attributeFilter: ['hidden']});
    paint();
  }
  // Only the disposable demonstration rearranges seats to suit the screen.
  // A real class, or a teacher's manual demo arrangement, is never overwritten.
  let demoRoomId = null, demoColumns = 0, demoAutoSeats = true;
  // Compare the room each student actually gets. A middle layout avoids the
  // jump from three rows straight to five on near-square classroom screens.
  function preferredDemoColumns(current = 0) {
    const width = Math.max(1, innerWidth - 28);
    const height = Math.max(1, innerHeight - 222);
    const size = columns => Math.min(width / columns - 4, height / Math.ceil(30 / columns) * .77);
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
  window.CH_GUEST = { enabled: true, isolated, ownClass, classStorage, signIn, isMine };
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
        evolveAt = exp;
        S.students = names.map((name, i) => Object.assign(NEWSTU(name), {
          g: i % 2 ? 'f' : 'm', br: BR[Math.floor(i / 2) % BR.length].id,
          exp: i ? exp : exp - 1, coins: 100, tix: 3, gtix: 1, day: TD(),
          seat: [i % S.grid.c, Math.floor(i / S.grid.c)]
        }));
        // Only the built-in sample roster gets illustrative loadouts.
        S.students.forEach((student,i)=>{
          if(i%2===0)return;
          const j=Math.floor(i/2);
          student.pet={id:'p'+(1+j%8),exp:[0,400,2000][j%3]};
          if(j%3===2)return;
          for(const slot of ['hat','wep','cape']){
            const choices=ITEMS.filter(it=>it.slot===slot&&canEquip(student,it));
            if(!choices.length)continue;
            const item=choices[j%choices.length];
            student.inv.push(item.id);
            student.eq[slot]=item.id;
          }
        });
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
      installBar();
      const available = new Set(['hall','class','seat','wheel','board','roll','quiet','quietworld','quiet-world',
        'tictactoe','tic-tac-toe','timer','pet','gacha','boss','claw','mono']);
      const explain = () => {
        modal('<h2>' + t('登入後使用完整功能', 'Sign in for all features') +
          '</h2><p>' + t('你可以先試玩加分、BOSS、扭蛋、夾公仔和棋盤。', 'Try points, boss battles, pet capsules, the claw machine and the board game.') +
          '</p><button class="nb" id="chGuestLogin">' + (mine ? t('免費儲存班級','Save for free') : t('免費註冊','Sign up free')) +
          '</button> <button class="nb" id="chGuestClose">' + t('繼續試玩','Keep exploring') + '</button>', () => {
            document.getElementById('chGuestClose').onclick = closeM;
            document.getElementById('chGuestLogin').onclick = () => { closeM(); mine ? ownClass() : signIn(true); };
          });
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
    let activityArt;
    try {
      const response = await fetch(artURL);
      if (response.ok) {
        const artwork = await response.json();
        // Pick the guest display sizes before the first render. The shared
        // manifest still points at the originals for the local teacher demo.
        artwork.art = artwork.art || {};
        for (const [key, entry] of Object.entries(window.CH_CHARACTER_ART_V1?.characters || {})) {
          artwork.art[key] = new URL(entry.src, document.baseURI).href;
        }
        for (const [key, entry] of Object.entries(window.CH_HALL_BOSS_ART_V1?.images || {})) {
          if (/^(hall_|boss_)/.test(key)) artwork.art[key] = new URL(entry.src, document.baseURI).href;
        }
        for (const [key, src] of Object.entries(artwork.art)) {
          if (key.startsWith('hall_')) artwork.art['nav_' + key.slice(5)] ||= src;
        }
        artwork.art.nav_world ||= artwork.art.hall_worldmap;
        // The engine warms every registered activity sprite at boot. Register their
        // URLs afterwards so the first visit only downloads the visible artwork.
        activityArt = {};
        for (const [key, src] of Object.entries(artwork.art)) {
          if (src.startsWith('guest-images/') && !/^(?:nav_|wx_|npc_|icon_|map_|team_)/.test(key)) {
            activityArt[key] = src;
            delete artwork.art[key];
          }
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
    if (activityArt) setTimeout(() => { Object.assign(BASEART.art, activityArt); }, 0);
    const seat = document.getElementById('SEATMODULE');
    if (seat) { const s = document.createElement('script'); s.src = seat.dataset.src; document.body.appendChild(s); }
    window.dispatchEvent(new Event('resize'));
  };
})();
