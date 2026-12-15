/* ClassHero personal plans. Pricing, promotions and checkout stay in the account shell. */
(() => {
  'use strict';
  const en = () => window.CH?.lang === 'en';
  const t = (zh, english) => en() ? english : zh;
  const isFree = () => window.CH?.entitlement().kind === 'free' && !window.CH.fpShared;

  function intro() {
    return '<section id="fpIntro"><div><img alt="" src="/app/character-art-v1/guest_kn2.webp"></div><div><b>' +
      t('一個班，永久免費', 'One class, free forever') + '</b><p>' +
      t('先體驗 30 天完整 Pro，無需信用卡。到期後可選一班繼續使用，最多 60 位學生。其他班級可隨時檢視和匯出。',
        'Try all Pro features for 30 days, no card needed. Then keep editing one class of up to 60 students. View or export your other classes anytime.') +
      '</p></div></section>';
  }

  function message(key) {
    const reasons = {
      rooms: t('免費版可編輯一班，最多 60 位學生。Pro 可同時管理多班，各班的座位、分數和角色都會保留。',
        'Free lets you edit one class of up to 60 students. Pro keeps all classes editable with separate seats, scores and heroes.'),
      reports: t('個別基本摘要可免費查看。Pro 可查看詳細摘要和學期趨勢，並一次複製、列印或匯出全班摘要。',
        'Individual summaries are free. Pro adds detailed summaries, term trends and whole-class copying, printing and export.'),
      games: t('小木屋和一般合作挑戰免費。Pro 可升級房屋，挑戰最高難度的魔王。已獲得的獎勵都會保留。',
        'The first house and regular co-op challenges are free. Pro adds house upgrades and the hardest boss battles. You keep your rewards.'),
      pending: t('暫存班級未匯入，原有班級未受影響。升級後請在暫存起計 24 小時內用同一瀏覽器登入並確認匯入。',
        'Your draft has not been imported. Your existing classes are safe. After upgrading, confirm the import in this browser within 24 hours of saving the draft.'),
      plans: t('Pro 可同時管理多班、批量整理家長摘要、查看學期趨勢和進行進階冒險。',
        'Manage multiple classes, prepare family summaries in bulk, see term trends and unlock advanced adventures with Pro.')
    };
    return reasons[key] || reasons.plans;
  }

  function upsell(key) {
    window.CH.upgradeCard(message(key));
  }

  window.CHPlan = {isFree, en, intro, message, upsell};
})();
