/* A small, dismissible next step in the hall. No scheduled messages or automatic checkout. */
(() => {
  'use strict';
  let installed = false;
  const $ = id => document.getElementById(id);
  const card = () => $('chTrialJourney');
  const t = (zh, en) => window.CH?.lang === 'en' ? en : zh;
  function el(tag, cls, label) {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = label;
    return node;
  }
  function trigger(selector) {
    const target = document.querySelector(selector);
    if (target && !target.disabled) { target.click(); return true; }
    return false;
  }
  const seat = () => trigger('#v-hall [data-hk="seat"]') || trigger('nav [data-v="seat"]');
  const resume = () => trigger('#chTeacherWeek .tw-last') || trigger('#chTeacherWeek .tw-start') || seat();
  const wheel = () => trigger('#v-hall [data-hk="wheel"]') || trigger('nav [data-v="wheel"]');
  function review() {
    const existing = document.querySelector('#chTeacherWeek .tw-review:not([hidden])');
    if (!existing && !trigger('#chTeacherWeek .tw-open')) return false;
    requestAnimationFrame(() => document.querySelector('#chTeacherWeek .tw-review')?.scrollIntoView({block:'nearest'}));
    return true;
  }
  function buildClass() {
    if (window.CH_LESSON_GUIDE?.quickClass?.()) return true;
    return trigger('#btnAdd');
  }
  function upgrade() { window.CH.upgradeCard(); return true; }
  function snapshot(stats) {
    const bits = [];
    if (stats?.days > 0) bits.push(t('有課堂記錄的日子共 ' + stats.days + ' 天',stats.days + (stats.days === 1 ? ' active day' : ' active days')));
    if (stats?.awards > 0) bits.push(t('加分 ' + stats.awards + ' 人次', stats.awards + (stats.awards === 1 ? ' student award' : ' student awards')));
    return bits.length ? t('此裝置近 30 天的本班記錄 · ','This class on this device · Last 30 days · ') + bits.join(' · ') : '';
  }
  function step(day, populated, stats, left) {
    const recap = snapshot(stats);
    if (day >= 23) {
      const urgent = day >= 28;
      return [
        urgent ? t('Pro 體驗還有 '+left+' 天', left === 1 ? '1 day left in your trial' : left+' days left in your trial')
          : t('看看這個月的課堂進展','Your month in class'),
        recap || t('Pro 到期後可選一班繼續免費使用，其餘個人班可查看及匯出。','Keep one class free after Pro. View or export your other classes.'),
        t('查看方案','View plans'), upgrade
      ];
    }
    if (!populated) return [t('先準備一個班級','Set up your first class'),
      t('貼上名單，每行一位學生。也可以只用座號。','Paste one student per line. Seat numbers work too.'),t('建立班級','Set up class'),buildClass];
    if (day >= 14) return [t('這兩週，誰獲得了鼓勵？','Who has had a chance to participate?'),
      recap || t('查看本週的課堂記錄，安排下一次發言機會。','Use this week’s records to plan who to invite next.'),t('查看本週','Review week'),review];
    if (day >= 7) return [t('這週，誰還沒有加分記錄？','Who hasn’t earned points yet this week?'),
      t('打開本週回顧，為下一堂課做好準備。','Check this week’s class activity before your next lesson.'),t('查看回顧','See review'),review];
    if (day >= 3) return [t('今天換個方式提問','Try a different way to call on students'),
      t('用轉盤抽一位學生，答對後直接加分。','Spin the wheel, then award points for a correct answer.'),t('打開轉盤','Open wheel'),wheel];
    // Reuse the dismissible hall tip. No in-lesson overlays or extra tracking.
    if (day <= 2 && stats?.awards > 0 && stats.days === 1 &&
        !window.CH?.fpShared && !document.body.classList.contains('chLockRO')) {
      return [t('下一堂，試試全班加分','Next lesson, try a class reward'),
        t('先約好「大家翻到第 24 頁就一起加分」。點「全班加分」後，接著讀第一行。','Agree on a page to turn to. Once everyone is ready, award the class and start reading the first line.'),
        t('繼續上課','Resume'),resume];
    }
    if (day === 2) return [t('接著上次的課堂','Pick up where you left off'),
      t('沿用已儲存的座位與分數，開始今天的課堂。','Start with your saved seats and points.'),t('繼續上課','Resume'),resume];
    return [t('讓準備好的學生先得到鼓勵','Recognise students who are ready'),
      t('從座位表選擇加分項目，再點選學生。','Choose a reward on the seating chart, then select a student.'),t('試一次加分','Award points'),seat];
  }
  function render() {
    const box = card();
    if (!box) return;
    const state = window.CH?.entitlement?.();
    const left = state?.daysLeft;
    const show = state?.kind === 'trial' && Number.isFinite(left) && left > 0 && window.CH.canWrite() && !$('chLockIc');
    if (!show) { box.replaceChildren(); return; }
    const day = Math.max(1,31-left);
    const hidden = 'ch:trial:hide:' + day + ':' + new Date().toDateString();
    try { if (sessionStorage.getItem(hidden)) { box.replaceChildren(); return; } } catch { /* private window */ }
    const stats = window.CHTeacherWeek?.summary?.(30);
    const [heading,desc,label,action] = step(day, !!stats?.students,stats,left);
    const text = el('div','tg-text','');
    text.append(el('strong','tg-title',heading),el('div','tg-desc',desc));
    const btn = el('button','tg-next',label);
    const dismiss = el('button','tg-dismiss','×');
    btn.type = dismiss.type = 'button';
    dismiss.setAttribute('aria-label',t('暫時收起提示','Dismiss this tip'));
    dismiss.onclick = () => {
      box.replaceChildren();
      try { sessionStorage.setItem(hidden,'1'); } catch { /* session storage unavailable */ }
    };
    btn.onclick = () => {
      if (action()) window.CHJourney?.event?.(action === upgrade ? 'trial_upgrade_clicked' : 'trial_guide_clicked');
      else window.CH_LESSON_GUIDE?.open?.();
    };
    box.replaceChildren(text,btn,dismiss);
  }
  function install() {
    if (installed) return;
    installed = true;
    document.addEventListener('ch:week-mounted',render);
    document.addEventListener('visibilitychange',() => { if (!document.hidden) render(); });
    render();
  }
  window.CHTrialGuide = Object.freeze({install});
})();
