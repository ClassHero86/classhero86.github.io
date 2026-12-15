/* Optional, browser-local transfer of a numbered guest roster into a personal class.
 * The application calls offer() after authenticated store.load(), before boot.
 * No demo room, teacher text, student names or live account credentials are copied.
 */
(() => {
  'use strict';
  const key = 'ch_guest_class_v1';
  const lifetime = 24 * 60 * 60 * 1000;
  const guest = window.CH_GUEST?.enabled;
  // The sandbox replaces Storage with memory stores. Its bridge can access only this key.
  const storage = guest ? window.CH_GUEST.classStorage : {
    read: () => localStorage.getItem(key),
    write: text => localStorage.setItem(key, text),
    clear: () => localStorage.removeItem(key)
  };
  if (guest) delete window.CH_GUEST.classStorage;
  const t = (zh, en) => window.CH?.lang === 'en' ? en : zh;
  const indexName = i => String(i + 1).padStart(2, '0');
  const number = (v, max = 10000000) => Number.isSafeInteger(v) && v >= 0 && v <= max ? v : 0;
  const branches = new Set(['fl', 'st', 'bf', 'ic', 'kn', 'dr']);
  const digits = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  const id = () => 'gc-' + digits(crypto.getRandomValues(new Uint8Array(16)));
  const track = event => window.CHJourney?.event?.(event);
  let imported = false, inFlight;

  // Whitelist on BOTH boundaries. A local draft is untrusted input.
  function character(s) {
    return {
      hue: number(s.hue, 359), g: s.g === 'm' ? 'm' : 'f', br: branches.has(s.br) ? s.br : '',
      exp: number(s.exp), tot: number(s.tot), gen: number(s.gen, 20), coins: number(s.coins),
      tix: number(s.tix, 99999), gtix: number(s.gtix, 9999),
      day: typeof s.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.day) ? s.day : '',
      dn: number(s.dn), stk: number(s.stk),
      wk: typeof s.wk?.k === 'string' && /^\d{4}-W\d{2}$/.test(s.wk.k) ?
        { k: s.wk.k, e: number(s.wk.e), d: number(s.wk.d), help: number(s.wk.help) } : null
    };
  }
  function read() {
    try {
      const raw = storage.read();
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (!d || typeof d.id !== 'string' || !/^gc-[0-9a-f]{32}$/.test(d.id) ||
          !Number.isSafeInteger(d.at) || d.at > Date.now() || Date.now() - d.at >= lifetime ||
          !Array.isArray(d.students) || !d.students.length || d.students.length > 60 ||
          !d.students.every(s => s && typeof s === 'object' && !Array.isArray(s)) ||
          (d.owner && (typeof d.owner !== 'string' || !/^[0-9a-f]{64}$/.test(d.owner)))) {
        if (storage.read() === raw) storage.clear();
        return null;
      }
      return {id: d.id, at: d.at, students: d.students.map(character), owner: d.owner || ''};
    } catch { return null; }
  }
  function write(draft) {
    const text = JSON.stringify(draft);
    storage.write(text);
    if (storage.read() !== text) throw new Error('Draft unavailable');
  }
  const same = (a, b) => a?.id === b?.id && a?.at === b?.at && a?.owner === b?.owner;
  function clear(d) {
    if (!same(read(), d)) return;
    storage.clear();
    if (same(read(), d)) throw new Error('Draft still present');
  }
  function roster(d, rooms) {
    const n = d.students.length, c = Math.min(10, Math.ceil(Math.sqrt(n * 1.5)), n);
    const base = t('我的班級', 'My class');
    let name = base, suffix = 2;
    while (rooms.some(r => r.name === name)) name = base + ' ' + suffix++;
    return {
      id: d.id, name, gender: 'mix', grid: {c, r: Math.ceil(n / c)},
      lastAct: d.students.reduce((last, s) => s.day > last ? s.day : last, ''),
      students: d.students.map((s, i) => ({
        ...character(s), id: d.id + '-' + indexName(i), name: indexName(i), seat: [i % c, Math.floor(i / c)]
      }))
    };
  }

  // Native dialog keeps keyboard focus and the confirmation above the loading overlay.
  function sheet(title, copy) {
    if (!document.getElementById('chTransferStyle')) {
      const style = document.createElement('style');
      style.id = 'chTransferStyle';
      style.textContent = `
        #chTransfer{box-sizing:border-box;width:min(446px,94vw);max-height:90dvh;overflow:auto;
          margin:auto;padding:clamp(17px,5vw,28px);border:2px solid #185345;border-radius:20px;
          font:16px/1.5 system-ui,sans-serif;text-align:left;background:#fffbee;color:#18382f;box-shadow:0 6px #185345}
        #chTransfer::backdrop{background:#102e2bcc}
        #chTransfer h2{margin:0 0 8px;color:#103d37;font:800 22px/1.3 system-ui,sans-serif}
        #chTransfer p{margin:0 0 13px;color:inherit;white-space:pre-line;overflow-wrap:anywhere}
        #chTransfer [role=status]{font-size:14px;color:#963222}
        #chTransfer menu{display:flex;flex-direction:column;gap:8px;margin:0;padding:0}
        #chTransfer button{border:1px solid #80a69a;border-radius:12px;padding:9px 14px;cursor:pointer;
          background:#fff;color:#103d37;font:700 15px/1.5 system-ui;min-height:44px}
        #chTransfer button.primary{background:#ffdc80;border-color:#bc8622}
        #chTransfer button.subtle{background:none;border-color:transparent;text-decoration:underline}
        #chTransfer button:focus-visible{outline:3px solid #176450;outline-offset:2px}
        #chTransfer button:disabled{opacity:.55;cursor:wait}
      `;
      document.head.append(style);
    }
    const el = document.createElement('dialog');
    el.id = 'chTransfer';
    el.setAttribute('data-notr', '');
    el.setAttribute('aria-labelledby', 'chTransferTitle');
    el.innerHTML = '<h2 id="chTransferTitle"></h2><p></p><p role="status"></p><menu></menu>';
    el.querySelector('h2').textContent = title;
    el.querySelector('p').textContent = copy;
    document.body.append(el);
    const note = el.querySelector('[role=status]');
    const close = () => { el.close(); el.remove(); };
    function action(name, label, fn, css = '') {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.action = name; b.className = css;
      b.textContent = label;
      b.onclick = fn;
      el.querySelector('menu').append(b);
      return b;
    }
    return {el, action, note, close};
  }

  function consent(room) {
    if (!guest || document.getElementById('chTransfer') || !room || !window.CH_GUEST.isMine(room)) return;
    track('guest_save_clicked');
    const prev = read(), count = room.students.length;
    const ui = sheet(t(`儲存班級（${count} 人）`, `Save your class · ${count} ${count === 1 ? 'student' : 'students'}`),
      t('只暫存編號、角色、分數、金幣和遊戲券。\n\n請在 24 小時內用這部裝置的同一瀏覽器登入，確認匯入。共用裝置上的其他人也可能查看或匯入。',
        'Only numbers, heroes, points, coins and tickets are saved as a draft.\n\nSign in and confirm import in this browser on this device within 24 hours. Anyone sharing it could view or import the draft.') +
      (prev && !prev.owner ? t('\n\n繼續會取代舊暫存。', '\n\nContinuing replaces the previous draft.') : ''));
    const go = signup => {
      const existing = read();
      if (!window.CH_GUEST.isMine(room) || !same(prev, existing) || existing?.owner) {
        ui.note.textContent = t('請先登入處理先前的匯入，或清除舊暫存後再試。', 'Sign in to finish the earlier import, or clear the previous draft before retrying.');
        return;
      }
      try {
        write({id: room.id, at: Date.now(), students: room.students.map(character), owner: ''});
      } catch {
        ui.note.textContent = t('無法暫存。請允許瀏覽器儲存資料後再試，或繼續試玩。', 'Storage is unavailable. Allow browser storage and retry, or keep exploring.');
        return;
      }
      window.CH_GUEST.signIn(signup);
    };
    if (prev?.owner) {
      ui.note.textContent = t('舊暫存尚待確認，請先用原帳戶登入或清除舊暫存。', 'An earlier import is pending. Sign in with the original account or clear that draft first.');
      ui.action('login', t('登入處理舊暫存（本班不會儲存）', 'Sign in for the old draft (discard this class)'), () => window.CH_GUEST.signIn(false), 'primary');
    } else {
      ui.action('signup', t('同意暫存，免費註冊', 'Save draft & sign up free'), () => go(true), 'primary');
      ui.action('login', t('同意暫存並登入', 'Save draft & sign in'), () => go(false));
    }
    ui.action('cancel', t('繼續試玩', 'Keep exploring'), ui.close, 'subtle').autofocus = !!prev;
    if (prev) ui.action('clear', t('清除舊暫存', 'Clear previous draft'), () => {
      try { clear(prev); ui.close(); consent(room); }
      catch { ui.note.textContent = t('未能清除暫存。', 'Could not clear the draft.'); }
    }, 'subtle');
    ui.el.oncancel = ui.close;
    ui.el.showModal();
  }

  // After the first write attempt an uncertain outcome can be retried only by
  // the same account. Store a per-draft digest instead of its email or user ID.
  async function fingerprint(d, user) {
    const data = new TextEncoder().encode(d.id + ':' + user.id);
    return digits(new Uint8Array(await crypto.subtle.digest('SHA-256', data)));
  }
  async function confirmImport({rec, user, store, api, canWrite, prepare}) {
    const draft = read();
    if (guest || !draft || !user?.id || !user.email || user.is_anonymous) return rec;
    if (draft.owner && draft.owner !== await fingerprint(draft, user)) return rec;
    const n = draft.students.length;
    const ui = sheet(t(`匯入 ${n} 人班級？`, `Import ${n} ${n === 1 ? 'student' : 'students'}?`),
      t(`登入帳戶\n${user.email}\n\n請確認帳戶和班級都屬於你。匯入會新增一班，保留原有班級。`,
        `Signed in as\n${user.email}\n\nConfirm the account and class are yours. This adds a new class and keeps existing classes.`));
    let busy = false;
    function alreadySaved(record) {
      return record && !record.pending && record.data?.rooms?.some(r => r.id === draft.id);
    }
    async function commit() {
      if (!same(read(), draft)) throw new Error('Draft changed');
      const owner = await fingerprint(draft, user);
      if (draft.owner && draft.owner !== owner) throw new Error('Different account');
      if (!canWrite() || store.uid !== user.id || store.busy || rec?.pending ||
          localStorage.getItem(store.pendingKey)) throw new Error('Pending save or read-only');
      const current = await api.session();
      if (current?.id !== user.id || current.email !== user.email || !same(read(), draft)) throw new Error('Session changed');
      if (alreadySaved(rec)) return rec;
      if (rec && (!Array.isArray(rec.data?.rooms) || !rec.data.rooms.length || !rec.version)) throw new Error('Invalid record');
      const rooms = rec?.data.rooms || [];
      const room = roster(draft, rooms);
      const data = {...(rec?.data || {v: 3, lang: window.CH.lang, askedFx: true}),
        rooms: [...rooms, room], cur: rooms.length, ts: Date.now()};
      prepare(data, room);
      // Re-check the active account and the store queue before the conditional
      // write. No store.save() here: queuing locally is not a cloud receipt.
      if (!canWrite() || store.busy || localStorage.getItem(store.pendingKey)) throw new Error('Pending save or read-only');
      draft.owner = owner;
      write(draft);
      const version = rec?.version || 0;
      const saved = await store.adapter.save(data, version);
      if (!saved || saved.version !== version + 1 || !alreadySaved(saved)) throw new Error('Missing receipt');
      store.version = saved.version;
      store.updated_at = saved.updated_at;
      return saved;
    }
    return new Promise(resolve => {
      const finish = result => { ui.close(); resolve(result); };
      const later = () => { if (!busy) finish(rec); };
      const submit = ui.action('import', t('確認新增班級', 'Add this class'), async () => {
        if (busy) return;
        busy = true;
        const buttons = ui.el.querySelectorAll('button');
        buttons.forEach(b => b.disabled = true);
        ui.note.textContent = t('正在儲存…', 'Saving…');
        let saved;
        try {
          saved = await (navigator.locks ? navigator.locks.request(key, commit) : commit());
        } catch {
          // A timeout may mean the server committed. Reload to reconcile IDs
          // before retrying or launching the app with stale data.
          ui.note.textContent = t('未能確認儲存。請檢查網絡、帳戶及同步狀態，再重新載入。', 'Could not confirm the save. Check the connection, account and sync status, then reload.');
          submit.textContent = t('重新載入', 'Reload');
          submit.onclick = () => location.reload();
          submit.disabled = false;
          return;
        }
        imported = true;
        try { clear(draft); } catch { /* A matching room ID prevents re-import. */ }
        finish(saved);
        track('guest_transfer_done');
      }, 'primary');
      if (!canWrite() || rec?.pending || store.busy) {
        submit.disabled = true;
        ui.note.textContent = t('請先確認帳戶可儲存及同步完成，再重新載入。', 'Check that you have write access and sync is complete, then reload.');
      }
      ui.action('later', t('稍後再說', 'Later'), later);
      ui.action('clear', t('清除此裝置的暫存', 'Clear draft on this device'), () => {
        if (busy) return;
        try { clear(draft); finish(rec); }
        catch { ui.note.textContent = t('未能清除暫存。', 'Could not clear the draft.'); }
      }, 'subtle');
      ui.el.oncancel = e => { e.preventDefault(); later(); };
      ui.el.showModal();
    });
  }

  window.CHTransfer = guest ? {id, roster, consent} : {
    pending: () => !!read(),
    get imported() { return imported; },
    offer: context => inFlight ||= confirmImport(context).finally(() => { inFlight = null; })
  };
})();
