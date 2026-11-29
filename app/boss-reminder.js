/*! © 2026 getClassHero — 86 Studio. */
(function (root) {
  'use strict';
  function localDay(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }
  function createLedger(storage, clock) {
    const memory = new Map();
    const key = context => 'ch:boss-reminder:v1:' + encodeURIComponent(JSON.stringify([context.account, context.classId]));
    return {
      key,
      seen(context) {
        const id = key(context), today = localDay(clock());
        if (memory.get(id) === today) return true;
        try { return !!storage && storage.getItem(id) === today; } catch (_) { return false; }
      },
      acknowledge(context) {
        const id = key(context), today = localDay(clock());
        memory.set(id, today);
        try { if (storage) storage.setItem(id, today); } catch (_) { /* Still deduplicate for this session. */ }
      }
    };
  }
  function installReminder(host, readContext, document, storage, clock = () => new Date(), guard = host.wdGuard) {
    const original = { step:host.wdStep, guard:host.wdGuardM, later:host.wdLater, close:host.closeM };
    const ledger = createLedger(storage, clock), pending = new Set();
    let active = null;
    const sameContext = (a, b) => !!a && !!b && a.account === b.account && a.classId === b.classId;
    const contextNow = () => { const value = readContext(); return value && value.account && value.classId ? {account:String(value.account), classId:String(value.classId)} : null; };
    function visibleButton() {
      const modal = document.getElementById('modal'), button = document.getElementById('wdGL');
      return modal && !modal.classList.contains('hide') && button ? button : null;
    }
    function captureVisible(context) {
      const button = visibleButton();
      if (!button) { active = null; return; }
      if (!active || active.button !== button) active = {context, button};
    }
    function show(context, manual, receiver, args) {
      if (!context || !sameContext(context, contextNow())) return false;
      if (!manual && ledger.seen(context)) return false;
      if (!manual && visibleButton()) return false;
      original.guard.apply(receiver || host, args || []);
      captureVisible(context);
      const button = visibleButton();
      if (button) {
        const en = !!(host.__i18n && typeof host.__i18n.on === 'function' && host.__i18n.on());
        button.textContent = en ? 'Not again today' : '今天不再提醒';
      }
      return !!button;
    }
    function request(context) {
      if (!context || ledger.seen(context) || visibleButton()) return;
      const day = localDay(clock()), ticket = ledger.key(context) + ':' + day;
      if (pending.has(ticket)) return;
      pending.add(ticket);
      try {
        original.later.call(host, () => {
          pending.delete(ticket);
          if (day !== localDay(clock()) || !sameContext(context, contextNow()) || ledger.seen(context)) return;
          if (guard(host.wdS())) show(context, false);
        });
      } catch (error) { pending.delete(ticket); throw error; }
    }
    host.wdGuardM = function () {
      const event = arguments[0];
      const manual = !!(event && event.currentTarget && event.currentTarget.id === 'wdFight');
      return show(contextNow(), manual, this, arguments);
    };
    host.closeM = function () {
      // Capture old map buttons too: they may hold a pre-install wdGuardM reference.
      captureVisible(contextNow());
      if (active && active.context && active.button === visibleButton()) ledger.acknowledge(active.context);
      active = null;
      return original.close.apply(this, arguments);
    };
    host.wdStep = function (amount) {
      const world = host.wdS(), context = contextNow();
      // The original blocked branch only emits a toast then returns zero.
      // Preserve its rule/return, replacing only that repetitive notification.
      if (!world.win && amount > 0 && guard(world)) { request(context); return 0; }
      const oldCard = host.nqCard, oldLater = host.wdLater, day = localDay(clock());
      // Keep the original movement function: no duplicated progression/reward logic.
      // Only its guardian notice is rerouted, and queued work is bound to this class.
      host.nqCard = function (card) {
        if (card && card.ic === '⚔️' && card.t === '區域守護者出現！') { request(context); return; }
        return oldCard.apply(this, arguments);
      };
      host.wdLater = function (callback, delay) {
        return oldLater.call(this, function () {
          if (day === localDay(clock()) && sameContext(context, contextNow())) return callback.apply(this, arguments);
        }, delay);
      };
      try { return original.step.apply(this, arguments); }
      finally { host.nqCard = oldCard; host.wdLater = oldLater; }
    };
    return {ledger, request, version:'1'};
  }
  if (typeof module === 'object' && module.exports) { module.exports = {localDay, createLedger, installReminder}; return; }
  if (!root.document || root.CH_BOSS_REMINDER) return;
  let installed = false, observer = null;
  function currentContext() {
    const room = typeof S !== 'undefined' && S;
    if (!room || !room.id) return null;
    const ch = root.CH, id = ch && ch.profile && ch.profile.user_id;
    // Never use a local fallback for an account app while it is signed out/loading.
    if (ch && !id && ch.mode !== 'local' && ch.mode !== 'guest') return null;
    return {classId:String(room.id), account:id ? 'account:' + id : ch && ch.mode === 'guest' ? 'guest' : 'local'};
  }
  function install() {
    if (installed) return true;
    // wdGuard is declared with const in APPMAIN: a global lexical binding,
    // intentionally not a window property (unlike the function declarations).
    const guard = typeof wdGuard === 'function' ? wdGuard : root.wdGuard;
    if (typeof guard !== 'function' || !['wdStep','wdGuardM','wdLater','wdS','closeM','nqCard'].every(name => typeof root[name] === 'function')) return false;
    let storage = null;
    try { storage = root.localStorage; } catch (_) {}
    installReminder(root, currentContext, root.document, storage, () => new Date(), guard);
    installed = true;
    if (observer) observer.disconnect();
    return true;
  }
  root.CH_BOSS_REMINDER = {install, version:'1'};
  if (!install()) {
    observer = new MutationObserver(install);
    observer.observe(document.documentElement, {childList:true, subtree:true});
  }
})(typeof window === 'object' ? window : globalThis);
