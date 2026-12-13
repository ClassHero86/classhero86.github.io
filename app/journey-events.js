/*! © 2026 86 Studio. Same-tab guest categories and signed-in classroom milestones. */
(function () {
  'use strict';
  if (window.CHJourney) return;
  const guestActions = new Set(['guest_class_created', 'guest_save_clicked']);
  const actions = new Set(['guest_transfer_done', 'lesson_started', 'week_review_opened',
    'weekly_goal_done', 'trial_guide_clicked', 'trial_upgrade_clicked']);
  const enabled = () => navigator.doNotTrack !== '1' && navigator.globalPrivacyControl !== true;
  const guest = () => !!window.CH_GUEST?.enabled || /\/guest\.html$/.test(location.pathname);
  const localDay = () => new Date().toDateString();
  const active = room => room && room.demo !== true && room.isDemo !== true &&
    !/^(示範班級|示范班级|示範班|示范班|demo(?: class| classroom)?|sample class|冒險示範班（虛構學生）|adventure demo \(fictional students\))$/i.test(String(room.name || '').trim()) &&
    Array.isArray(room.students) && room.students.length > 0;
  const populated = data => Array.isArray(data?.rooms) && data.rooms.some(active);
  function language() {
    const lang = new URLSearchParams(location.search).get('lang');
    return (typeof DB !== 'undefined' && DB?.lang || lang || window.CH?.lang || document.documentElement.lang || '').startsWith('en') ? 'en' : 'zh';
  }
  let account = null;
  // Only authenticated Supabase RPCs. The server derives the account, calendar
  // day and time. No account IDs, room keys, scores or session IDs in the body.
  async function send(ctx, name) {
    if (!ctx || account !== ctx || guest() || !enabled()) return;
    const day = localDay();
    if (ctx.sent.get(name) === day || ctx.pending.has(name)) return;
    ctx.pending.add(name);
    let timer;
    try {
      const { data, error } = await ctx.sb.auth.getSession();
      if (error || account !== ctx || data?.session?.user?.id !== ctx.id || !enabled() || guest()) return;
      const abort = new AbortController();
      timer = setTimeout(() => abort.abort(), 5000);
      const result = await ctx.sb.rpc('record_teacher_journey', { p_event_name: name, p_lang: language() })
        .abortSignal(abort.signal);
      if (!result.error && ['accepted', 'duplicate'].includes(result.data)) ctx.sent.set(name, day);
    } catch (_) { /* A missing RPC or failed network must never stop classroom work. */ }
    finally { clearTimeout(timer); ctx.pending.delete(name); }
  }
  function event(name) {
    try {
      if (!enabled()) return;
      if (guest()) {
        if (guestActions.has(name)) window.CH_FUNNEL?.track(name);
      } else if (actions.has(name)) {
        // The import dialog reconciles a lost response by matching the exact
        // draft ID in an already committed cloud record. No second save occurs.
        if (name === 'guest_transfer_done' && account?.recoveredFirst) {
          account.recoveredFirst = false;
          account.classDue = true;
          recordFirstClass(account);
        }
        void send(account, name);
      }
    } catch (_) {}
  }
  function award() {
    // Called after the existing award/awardMany hook proves a positive EXP delta.
    if (account && enabled() && !guest()) account.award = { day: localDay() };
  }
  function savedAward(ctx, marker) {
    if (!marker || account !== ctx || marker.day !== localDay()) return;
    if (ctx.award === marker) ctx.award = null;
    void send(ctx, 'award_day');
  }
  function savedShared() {
    if (account) savedAward(account, account.award);
  }
  function recordFirstClass(ctx) {
    if (!ctx.classDue || ctx.sent.has('class_created') || ctx !== account || !enabled() || guest()) return;
    // Coalesce saves while an RPC is in flight. Retry only on another
    // successful cloud save. A duplicate confirms a previously lost reply.
    if (ctx.pending.has('class_created')) { ctx.resaved = true; return; }
    ctx.resaved = false;
    void send(ctx, 'class_created').then(() => {
      if (ctx.sent.has('class_created')) ctx.classDue = false;
      else if (ctx.resaved) recordFirstClass(ctx);
    }).catch(() => {});
  }
  function observeCloud(ctx, adapter) {
    // Observe the existing adapter's fulfilled promises only. Return its original
    // promises, including rejections, to the conflict/offline handler unchanged.
    const load = adapter.load, save = adapter.save;
    adapter.load = function () {
      const request = load.apply(this, arguments);
      void request.then(rec => {
        if (account !== ctx) return;
        const rooms = Array.isArray(rec?.data?.rooms) ? rec.data.rooms.filter(active) : [];
        const archived = Array.isArray(rec?.data?.arch) && rec.data.arch.some(active);
        ctx.hasClass = rooms.length > 0 || archived;
        ctx.recoveredFirst = !rec?.pending && !archived && rooms.length === 1 &&
          /^gc-[0-9a-f]{32}$/.test(rooms[0].id);
      }).catch(() => {});
      return request;
    };
    adapter.save = function () {
      const marker = ctx.award;
      const request = save.apply(this, arguments);
      void request.then(rec => {
        if (account !== ctx || rec?.pending) return;
        ctx.recoveredFirst = false;
        if (!populated(rec?.data)) return;
        // NEWROOM creates an empty shell. The first successful roster save,
        // including a teacher's explicitly transferred roster, is the milestone.
        if (ctx.hasClass === false && enabled()) ctx.classDue = true;
        ctx.hasClass = true;
        recordFirstClass(ctx);
        savedAward(ctx, marker);
      }).catch(() => {});
      return request;
    };
  }
  function connect(sb, id) {
    try {
      if (guest() || !enabled() || !id || !sb?.auth || account?.id === id) return;
      const ctx = { id, sb, sent: new Map(), pending: new Set(), award: null };
      account = ctx;
      sb.auth.onAuthStateChange((_event, session) => {
        if (session?.user?.id !== id && account === ctx) {
          account = null;
          ctx.award = null;
          ctx.sent.clear();
          ctx.pending.clear();
        }
      });
      if (window.store?.uid === id && window.store.adapter?.name === 'supabase') observeCloud(ctx, window.store.adapter);
      if (window.CH_FUNNEL?.takeGuestSignup()) void send(ctx, 'guest_signup');
    } catch (_) { /* App startup always proceeds. */ }
  }
  window.CHJourney = Object.freeze({ connect, event, award, savedShared });
})();
