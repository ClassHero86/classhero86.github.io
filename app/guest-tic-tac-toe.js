/*! © 2026 getClassHero — 86 Studio. */
(function (root) {
  'use strict';
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function createGame(starter = 'X', random = Math.random) {
    const first = starter === 'random' ? (random() < .5 ? 'X' : 'O') : starter === 'O' ? 'O' : 'X';
    return { cells: Array(9).fill(null), turn: first, first, phase: 'question', winner: null, winning: [], draw: false, rewarded: false };
  }
  function answer(game, correct) {
    if (game.phase !== 'question' || game.winner || game.draw) return false;
    if (correct) game.phase = 'place';
    else game.turn = game.turn === 'X' ? 'O' : 'X';
    return true;
  }
  function play(game, index) {
    if (game.phase !== 'place' || !Number.isInteger(index) || index < 0 || index > 8 || game.winner || game.draw || game.cells[index]) return false;
    game.cells[index] = game.turn;
    const line = lines.find(row => row.every(i => game.cells[i] === game.turn));
    if (line) { game.winner = game.turn; game.winning = line.slice(); game.phase = 'finished'; }
    else if (game.cells.every(Boolean)) { game.draw = true; game.phase = 'finished'; }
    else { game.turn = game.turn === 'X' ? 'O' : 'X'; game.phase = 'question'; }
    return true;
  }
  function rosterSnapshot(students) {
    const seen = new Set();
    return (Array.isArray(students) ? students : []).flatMap(student => {
      if (!student || student.id == null) return [];
      const id = String(student.id);
      if (!id || seen.has(id)) return [];
      seen.add(id);
      return [{id, name: String(student.name || '')}];
    });
  }
  function splitRoster(students, random = Math.random) {
    const ids = rosterSnapshot(students).map(student => student.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.max(0, Math.floor(random() * (i + 1))));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    const groups = {X: [], O: []};
    ids.forEach((id, i) => groups[i % 2 ? 'O' : 'X'].push(id));
    return groups;
  }
  function moveStudent(groups, id, team) {
    if (!['X', 'O'].includes(team) || ![...groups.X, ...groups.O].includes(id)) return false;
    groups.X = groups.X.filter(value => value !== id);
    groups.O = groups.O.filter(value => value !== id);
    groups[team].push(id);
    return true;
  }
  if (typeof module === 'object' && module.exports) { module.exports = { createGame, answer, play, rosterSnapshot, splitRoster, moveStudent }; return; }
  if (!root.document || document.getElementById('ttt-dialog')) return;
  const words = {
    title: ['井字過三關', 'Tic-tac-toe'], close: ['關閉', 'Close'],
    intro: ['全班分兩組，由老師口頭或使用外部教材出題。答對才能落一子；答錯換另一隊。', 'Split the class into two teams. Ask questions aloud or use your own materials. A correct answer earns one move; a wrong answer passes the turn.'],
    rules: ['橫向、直向或斜向連成三格即獲勝；九格填滿仍未連線則和局。', 'Make a line of three across, down or diagonally to win. A full board without a line is a draw.'],
    teamX: ['X 隊', 'Team X'], teamO: ['O 隊', 'Team O'],
    turn: ['輪到 {team} 回答', '{team}: answer the question'], win: ['{team} 獲勝！', '{team} wins!'],
    draw: ['和局！兩隊再挑戰一次。', 'Draw! Try another round.'],
    reset: ['依目前設定重新開始', 'Restart with these settings'], start: ['開始對戰', 'Start game'],
    setup: ['先手與分組', 'First turn and teams'], starter: ['先手', 'First turn'], random: ['隨機決定', 'Choose randomly'],
    actualFirst: ['本局先手：{team}', 'This round starts with {team}'],
    ready: ['先選擇先手與分組，再開始對戰。', 'Choose the first turn and teams, then start the game.'],
    place: ['{team} 答對了！請選一個空格。', '{team} answered correctly! Choose one empty square.'],
    correct: ['答對，可以落子', 'Correct — place a mark'], wrong: ['答錯，換隊', 'Wrong — pass the turn'],
    correctHint: ['由老師判斷答案；每次答對只可落一子。', 'The teacher checks answers. Each correct answer allows one move.'],
    configure: ['結束本局並調整', 'End this round and edit'],
    fixed: ['本局已固定分組與先手。需要修改時，請先結束本局並調整。', 'Teams and first-turn settings are fixed for this round. End this round to edit them.'],
    shuffle: ['平均隨機分成兩組', 'Shuffle into two balanced teams'],
    nameX: ['X 隊名稱', 'Team X name'], nameO: ['O 隊名稱', 'Team O name'],
    count: ['{n} 人', '{n} students'], student: ['學生 {n}', 'Student {n}'],
    move: ['將 {name} 移至 {team}', 'Move {name} to {team}'], moveShort: ['移至 {team}', 'Move to {team}'],
    noMembers: ['此隊目前沒有名單成員，仍可進行問答。', 'No roster members on this team. You can still play.'],
    noRoster: ['目前班級沒有學生名單。仍可用 X／O 兩隊進行口頭問答。', 'This class has no student roster. You can still play as teams X and O.'],
    oneStudent: ['目前只有一位學生；仍可用 X／O 兩隊進行問答。', 'There is only one student in this class. You can still play as teams X and O.'],
    rosterInfo: ['從目前班級讀取 {n} 位學生；可隨機分組或逐一調隊。', 'Loaded {n} students from the current class. Shuffle or move students between teams.'],
    classLabel: ['目前班級：{name}', 'Current class: {name}'], noClass: ['尚未載入班級', 'No class loaded'],
    localGroups: ['此處分組只用於這個遊戲，不會更改班級原有分組或學生資料。', 'These teams are only for this game. Existing class groups and student data are unchanged.'],
    rosterChanged: ['班級或學生名單已變更，請確認分組後重新開始。', 'The class or roster has changed. Check the teams and start again.'],
    cell: ['第 {row} 列，第 {col} 格：{value}', 'Row {row}, column {col}: {value}'], empty: ['空格', 'empty'],
    note: ['老師操作棋盤；獲勝隊伍每位成員會自動加 1 分。', 'Teacher-operated board. Every member of the winning team gets +1 point automatically.'],
    rewardLine: ['全隊每位同學 +{n} 分', 'Every team member gets +{n} point'],
    rewardNoMembers: ['此隊沒有名單成員，未加分。', 'No roster members on this team — no points awarded.'],
    rewardOk: ['知道', 'Got it']
  };
  const english = () => {
    try {
      if (root.__i18n && typeof root.__i18n.on === 'function') return !!root.__i18n.on();
      const lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('ch_lang') || document.documentElement.lang;
      return /^en/i.test(lang || '');
    } catch (_) { return false; }
  };
  function text(key, values = {}) {
    return words[key][english() ? 1 : 0].replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
  }
  const style = document.createElement('style');
  style.textContent = `
    #ttt-dialog[hidden]{display:none!important}
    #ttt-dialog{--ttt-paper:linear-gradient(#341a7d,#1e0f4d);--ttt-ink:#fff;--ttt-edge:var(--gold,#ffd23d);--ttt-shadow:#0d0628;--ttt-card:#1d0f4a;--ttt-card-edge:var(--line,#5b34c9);--ttt-x:var(--cyan,#48e5ff);--ttt-x-bg:#10364b;--ttt-o:var(--pink,#ff5ea8);--ttt-o-bg:#481c3b;--ttt-button:linear-gradient(#4b2ba8,#33197a);--ttt-current:var(--ttt-x);--ttt-current-bg:var(--ttt-x-bg);position:fixed;inset:0;z-index:100100;background:#0d0628b8;padding:16px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;font-family:inherit}
    body.park #ttt-dialog{--ttt-paper:var(--paper,#fffdf6);--ttt-ink:var(--ink,#3b2a1a);--ttt-edge:var(--ink,#3b2a1a);--ttt-shadow:var(--ink,#3b2a1a);--ttt-card:#fff;--ttt-card-edge:var(--line,#3b2a1a);--ttt-x:var(--cyan,#0a7fa8);--ttt-x-bg:#e5f6fb;--ttt-o:var(--pink,#d63d86);--ttt-o-bg:#fff0f5;--ttt-button:#fff;background:#3b2a1a73}
    #ttt-dialog[data-turn="O"]{--ttt-current:var(--ttt-o);--ttt-current-bg:var(--ttt-o-bg)}
    #ttt-dialog *{box-sizing:border-box}
    #ttt-dialog .ttt-panel{width:min(900px,100%);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;background:var(--ttt-paper);color:var(--ttt-ink);border:4px solid var(--ttt-edge);border-radius:22px;box-shadow:0 9px 0 var(--ttt-shadow);padding:20px;font-family:inherit}
    #ttt-dialog .ttt-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
    #ttt-dialog h2{font-size:clamp(22px,3vw,32px);margin:0;color:var(--ttt-edge)}
    #ttt-dialog p{font-size:16px;line-height:1.5;margin:12px 0}
    #ttt-dialog .ttt-teams{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px auto;max-width:560px}
    #ttt-dialog .ttt-team{padding:10px;border:3px solid var(--ttt-card-edge);border-radius:14px;text-align:center;font-size:clamp(20px,3vw,28px);font-weight:800;box-shadow:0 3px 0 var(--ttt-shadow)}
    #ttt-dialog .ttt-x{color:var(--ttt-x);background:var(--ttt-x-bg)}
    #ttt-dialog .ttt-o{color:var(--ttt-o);background:var(--ttt-o-bg)}
    #ttt-dialog .ttt-team[aria-current="true"]{border-color:currentColor;box-shadow:0 3px 0 var(--ttt-shadow),inset 0 0 0 2px currentColor}
    #ttt-dialog .ttt-status{font-size:clamp(21px,3vw,30px);font-weight:800;text-align:center;margin:10px 0;min-height:1.5em}
    #ttt-dialog .ttt-board{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(100%,48vh,450px);margin:0 auto}
    #ttt-dialog .ttt-cell{aspect-ratio:1;min-width:0;min-height:44px;border:3px solid var(--ttt-card-edge);border-radius:14px;background:var(--ttt-card);font-family:inherit;font-size:clamp(28px,7vh,70px);font-weight:900;line-height:1;cursor:pointer;opacity:1;box-shadow:0 4px 0 var(--ttt-shadow)}
    #ttt-dialog .ttt-cell.ttt-x{color:var(--ttt-x);background:var(--ttt-x-bg)}
    #ttt-dialog .ttt-cell.ttt-o{color:var(--ttt-o);background:var(--ttt-o-bg)}
    #ttt-dialog .ttt-cell:disabled{cursor:default;opacity:1}
    #ttt-dialog .ttt-cell.ttt-winning{border-color:var(--green,#5ee66b);box-shadow:0 4px 0 var(--ttt-shadow),inset 0 0 0 3px var(--green,#5ee66b)}
    #ttt-dialog .ttt-cell:not(:disabled){border-color:var(--ttt-current);color:var(--ttt-current)}
    #ttt-dialog .ttt-cell:not(:disabled):is(:hover,:focus-visible){border-color:var(--ttt-current);background:var(--ttt-current-bg)}
    #ttt-dialog .ttt-cell[data-preview]:not(:disabled):is(:hover,:focus-visible)::before{content:attr(data-preview);opacity:.45}
    #ttt-dialog button:focus-visible{outline:4px solid var(--ttt-current);outline-offset:3px}
    #ttt-dialog .ttt-action{border:3px solid var(--ttt-card-edge);border-radius:14px;background:var(--ttt-button);color:var(--ttt-ink);font-family:inherit;font-weight:800;font-size:16px;padding:10px 16px;min-height:44px;cursor:pointer;box-shadow:0 4px 0 var(--ttt-shadow)}
    #ttt-dialog .ttt-action:active{transform:translateY(3px);box-shadow:0 1px 0 var(--ttt-shadow)}
    #ttt-dialog .ttt-actions{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:16px}
    #ttt-dialog #ttt-reset{background:linear-gradient(#ffd23d,#ff9f3d);color:#2a1d12}
    #ttt-dialog .ttt-note{font-size:14px;color:var(--dim,#c8b8f5);text-align:center}
    #ttt-dialog .ttt-action:disabled{cursor:default;opacity:.55;transform:none}
    #ttt-dialog .ttt-setup{border:3px solid var(--ttt-card-edge);border-radius:14px;padding:10px 12px;margin:12px 0}
    #ttt-dialog .ttt-setup summary{font-weight:800;font-size:18px;cursor:pointer;min-height:30px}
    #ttt-dialog .ttt-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}
    #ttt-dialog .ttt-fields label{display:block;font-size:16px;font-weight:700;min-width:0}
    #ttt-dialog .ttt-fields input,#ttt-dialog .ttt-fields select{display:block;width:100%;margin-top:6px;border:3px solid var(--ttt-card-edge);border-radius:12px;background:var(--ttt-card);color:var(--ttt-ink);font:inherit;padding:8px;min-height:44px}
    #ttt-dialog .ttt-fields :disabled{opacity:.65}
    #ttt-dialog .ttt-roster{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
    #ttt-dialog .ttt-members{max-height:200px;overflow:auto;list-style:none;padding:0;margin:8px 0;border-top:2px solid var(--ttt-card-edge)}
    #ttt-dialog .ttt-members li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--ttt-card-edge);font-size:16px;overflow-wrap:anywhere}
    #ttt-dialog .ttt-members .ttt-action{font-size:14px;padding:6px;min-width:54px;flex-shrink:0}
    #ttt-dialog .ttt-team small{display:block;font-size:15px;margin-top:4px;font-weight:600}
    #ttt-dialog .ttt-gate{border:3px solid var(--ttt-current);border-radius:14px;padding:10px;margin:12px auto;max-width:640px;background:var(--ttt-current-bg);color:var(--ttt-ink)}
    #ttt-dialog .ttt-gate .ttt-actions{margin-top:0}
    #ttt-dialog .ttt-gate p{margin:8px 0 0;font-size:14px;text-align:center}
    #ttt-dialog [hidden]{display:none!important}
    @media(max-width:480px){#ttt-dialog .ttt-fields{grid-template-columns:1fr}#ttt-dialog .ttt-roster{gap:8px}#ttt-dialog .ttt-members li{flex-wrap:wrap}#ttt-dialog .ttt-members{max-height:160px}#ttt-dialog .ttt-gate .ttt-action{flex:1;min-width:120px}}
    @media(max-width:480px){#ttt-dialog{padding:8px}#ttt-dialog .ttt-panel{padding:14px;max-height:calc(100dvh - 16px)}#ttt-dialog .ttt-board{width:min(100%,42vh)}#ttt-dialog .ttt-teams{gap:8px}#ttt-dialog .ttt-cell{border-radius:10px}}
  `;
  document.head.appendChild(style);
  const dialog = document.createElement('div');
  dialog.id = 'ttt-dialog'; dialog.hidden = true; dialog.tabIndex = -1;
  dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'ttt-title'); dialog.setAttribute('data-notr', '');
  dialog.innerHTML = `<div class="ttt-panel">
    <div class="ttt-top"><h2 id="ttt-title"></h2><button type="button" id="ttt-close" class="ttt-action"></button></div>
    <p id="ttt-intro"></p><p id="ttt-roster-notice" role="status" hidden></p>
    <details id="ttt-setup" class="ttt-setup" open><summary id="ttt-setup-label"></summary>
      <p id="ttt-class-label"></p><p id="ttt-roster-hint"></p>
      <div class="ttt-fields">
        <label><span id="ttt-starter-label"></span><select id="ttt-starter"><option value="X"></option><option value="O"></option><option value="random"></option></select></label>
        <div class="ttt-actions"><button type="button" id="ttt-shuffle" class="ttt-action"></button></div>
        <label><span id="ttt-nameX-label"></span><input id="ttt-nameX" maxlength="20" autocomplete="off"></label>
        <label><span id="ttt-nameO-label"></span><input id="ttt-nameO" maxlength="20" autocomplete="off"></label>
      </div>
      <div class="ttt-roster"><section><h3 id="ttt-roster-X-title"></h3><ul id="ttt-members-X" class="ttt-members"></ul></section><section><h3 id="ttt-roster-O-title"></h3><ul id="ttt-members-O" class="ttt-members"></ul></section></div>
      <p id="ttt-local-groups" class="ttt-note"></p><p id="ttt-fixed" hidden></p>
      <button type="button" id="ttt-configure" class="ttt-action" hidden></button>
    </details>
    <div class="ttt-actions"><button type="button" id="ttt-reset" class="ttt-action"></button><span id="ttt-actual-first"></span></div>
    <div class="ttt-teams"><div class="ttt-team ttt-x" id="ttt-teamX"></div><div class="ttt-team ttt-o" id="ttt-teamO"></div></div>
    <div id="ttt-status" class="ttt-status" role="status" aria-live="polite" aria-atomic="true"></div>
    <div class="ttt-gate"><div class="ttt-actions"><button type="button" id="ttt-correct" class="ttt-action"></button><button type="button" id="ttt-wrong" class="ttt-action"></button></div><p id="ttt-correct-hint"></p></div>
    <div class="ttt-board" role="group" aria-describedby="ttt-rules"></div><p id="ttt-rules"></p><p id="ttt-note" class="ttt-note"></p>
  </div>`;
  document.body.appendChild(dialog);
  const get = id => document.getElementById('ttt-' + id);
  let game = createGame(), previousFocus = null, started = false, starterChoice = 'X';
  let members = [], groups = {X: [], O: []}, teamNames = {X: '', O: ''};
  let classKey = null, rosterSignature = null, className = '', rosterNotice = false;
  const teamName = mark => teamNames[mark].trim() ? mark + ' · ' + teamNames[mark].trim() : text('team' + mark);
  function currentRoster() {
    // S.id and S.students[id/name] are the same read-only input used by the
    // existing class tools. Never write to S, DB, student.team or call save().
    try {
      const room = typeof S !== 'undefined' && S;
      const account = root.CH && root.CH.profile && root.CH.profile.user_id || 'local';
      return {key: account + ':' + (room && room.id || 'no-class'), name: room && String(room.name || ''), students: rosterSnapshot(room && room.students)};
    } catch (_) { return {key:'no-class', name:'', students:[]}; }
  }
  function syncRoster() {
    const snapshot = currentRoster(), signature = JSON.stringify(snapshot.students);
    if (classKey === snapshot.key && rosterSignature === signature) { className = snapshot.name; return false; }
    const previousClass = classKey;
    rosterNotice = previousClass !== null;
    if (previousClass !== snapshot.key) { teamNames = {X:'', O:''}; starterChoice = 'X'; }
    classKey = snapshot.key; rosterSignature = signature; className = snapshot.name;
    members = snapshot.students; groups = splitRoster(members);
    started = false; game = createGame(starterChoice); get('setup').open = true;
    return true;
  }
  function sameRoster() {
    if (!syncRoster()) return true;
    render(); get('reset').focus(); return false;
  }
  // 獲勝獎勵：每位隊員 +REWARD_POINTS（經 APPMAIN 正式 awardMany → save，expired 會被外殼攔）。
  const REWARD_POINTS = 1;
  function rewardEsc(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function awardWin() {
    if (!game.winner || game.rewarded) return;
    game.rewarded = true;
    const mark = game.winner, team = teamName(mark), ids = groups[mark] || [];
    // APPMAIN 用頂層 let S（唔係 window.S），所以要用同 currentRoster 一樣嘅裸名存取。
    let classData = null;
    try { classData = (typeof S !== 'undefined' && S) ? S : null; } catch (_) {}
    const all = classData && Array.isArray(classData.students) ? classData.students : [];
    const list = all.filter(student => student && ids.includes(String(student.id)));
    const names = list.map(student => String(student.name || '').trim()).filter(Boolean);
    if (list.length && typeof root.awardMany === 'function') {
      try { root.awardMany(list, REWARD_POINTS, text('win', {team: team})); } catch (_) {}
    }
    try { close(); } catch (_) {}
    try { if (typeof root.confetti === 'function') root.confetti(120); } catch (_) {}
    const line = list.length ? text('rewardLine', {n: REWARD_POINTS}) : text('rewardNoMembers');
    const who = names.length
      ? '<p style="text-align:center;font-size:1.05em;line-height:1.7;margin:0 0 8px;overflow-wrap:anywhere">'
        + rewardEsc(names.join(english() ? ', ' : '、')) + '</p>'
      : '';
    const html = '<div style="text-align:center;font-size:clamp(40px,10vw,72px);line-height:1.1">🏆</div>'
      + '<h2 style="text-align:center;margin:8px 0 6px">' + text('win', {team: rewardEsc(team)}) + '</h2>'
      + who
      + '<p style="text-align:center;font-size:1.15em;font-weight:800;margin:0 0 10px">' + rewardEsc(line) + '</p>'
      + '<div class="row" style="justify-content:center"><button class="nb" id="ttt-reward-ok">' + text('rewardOk') + '</button></div>';
    if (typeof root.modal === 'function') {
      try {
        root.modal(html, () => {
          const ok = document.getElementById('ttt-reward-ok');
          document.dispatchEvent(new CustomEvent('ttt-victory',{detail:{list,team,mark}}));
          if (ok) { ok.onclick = () => { if (typeof root.closeM === 'function') root.closeM(); }; ok.focus(); }
        });
      } catch (_) {}
    } else if (typeof root.toast === 'function') {
      try { root.toast('🏆 ' + team); } catch (_) {}
    }
    try { if (typeof root.render === 'function') root.render(); } catch (_) {}
  }
  const board = dialog.querySelector('.ttt-board');
  const cells = Array.from({length: 9}, (_, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'ttt-cell'; button.dataset.cell = index;
    button.addEventListener('click', () => {
      if (!sameRoster() || !started || !play(game, index)) return;
      render();
      if (game.winner) { awardWin(); return; }   // awardWin 會關閉棋盤並彈結果
      if (game.draw) get('reset').focus();
      else get('correct').focus();
    });
    board.appendChild(button); return button;
  });
  function renderRoster() {
    ['X','O'].forEach(mark => {
      get('roster-' + mark + '-title').textContent = teamName(mark) + ' · ' + text('count', {n:groups[mark].length});
      const list = get('members-' + mark); list.replaceChildren();
      if (!groups[mark].length) {
        const item = document.createElement('li'); item.textContent = text('noMembers'); list.appendChild(item);
      }
      groups[mark].forEach(id => {
        const student = members.find(item => item.id === id);
        if (!student) return;
        const name = student.name || text('student', {n:members.indexOf(student) + 1});
        const other = mark === 'X' ? 'O' : 'X';
        const item = document.createElement('li'), label = document.createElement('span'), move = document.createElement('button');
        label.textContent = name; move.type = 'button'; move.className = 'ttt-action'; move.dataset.studentId = id;
        move.textContent = text('moveShort', {team:other});
        move.setAttribute('aria-label', text('move', {name, team:teamName(other)})); move.disabled = started;
        move.onclick = () => {
          if (!sameRoster() || started || !moveStudent(groups, id, other)) return;
          render();
          const focus = Array.from(dialog.querySelectorAll('[data-student-id]')).find(button => button.dataset.studentId === id);
          if (focus) focus.focus();
        };
        item.append(label, move); list.appendChild(item);
      });
    });
  }
  function render() {
    ['title','close','intro','rules','note','correct','wrong','shuffle','configure'].forEach(id => { get(id).textContent = text(id); });
    get('setup-label').textContent = text('setup');
    get('starter-label').textContent = text('starter'); get('correct-hint').textContent = text('correctHint');
    get('class-label').textContent = text('classLabel', {name:className || text('noClass')});
    get('roster-hint').textContent = members.length === 0 ? text('noRoster') : members.length === 1 ? text('oneStudent') : text('rosterInfo', {n:members.length});
    get('local-groups').textContent = text('localGroups');
    get('fixed').textContent = text('fixed'); get('fixed').hidden = !started;
    get('configure').hidden = !started;
    get('roster-notice').textContent = text('rosterChanged'); get('roster-notice').hidden = !rosterNotice;
    get('starter').value = starterChoice; get('starter').disabled = started;
    Array.from(get('starter').options).forEach(option => { option.textContent = text(option.value === 'random' ? 'random' : 'team' + option.value); });
    get('shuffle').disabled = started || members.length === 0;
    get('reset').textContent = text(started ? 'reset' : 'start');
    get('actual-first').textContent = started ? text('actualFirst', {team:teamName(game.first)}) : '';
    ['X','O'].forEach(mark => {
      get('name' + mark + '-label').textContent = text('name' + mark);
      get('name' + mark).placeholder = text('team' + mark); get('name' + mark).disabled = started;
      if (get('name' + mark).value !== teamNames[mark]) get('name' + mark).value = teamNames[mark];
      const team = get('team' + mark); team.replaceChildren();
      const label = document.createElement('span'), count = document.createElement('small');
      label.textContent = teamName(mark); count.textContent = text('count', {n:groups[mark].length}); team.append(label, count);
      team.setAttribute('aria-current', String(started && !game.winner && !game.draw && game.turn === mark));
    });
    dialog.dataset.turn = game.turn;
    board.setAttribute('aria-label', text('title'));
    get('status').textContent = !started ? text('ready') : game.winner ? text('win', {team:teamName(game.winner)}) : game.draw ? text('draw') : text(game.phase === 'place' ? 'place' : 'turn', {team:teamName(game.turn)});
    get('correct').disabled = get('wrong').disabled = !started || game.phase !== 'question';
    cells.forEach((button, i) => {
      button.textContent = game.cells[i] || '';
      button.className = 'ttt-cell' + (game.cells[i] ? ' ttt-' + game.cells[i].toLowerCase() : '') + (game.winning.includes(i) ? ' ttt-winning' : '');
      button.disabled = !started || game.phase !== 'place' || !!game.cells[i];
      if (!button.disabled) button.dataset.preview = game.turn; else delete button.dataset.preview;
      button.setAttribute('aria-label', text('cell', {row:Math.floor(i / 3) + 1, col:i % 3 + 1, value:game.cells[i] || text('empty')}));
    });
    renderRoster();
  }
  function open() {
    if (!dialog.hidden) return;
    previousFocus = document.activeElement; dialog.hidden = false; syncRoster(); render();
    (started ? cells.find(button => !button.disabled) || (game.phase === 'question' ? get('correct') : get('reset')) : get('starter')).focus();
  }
  function close() {
    dialog.hidden = true;
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
  }
  get('close').onclick = close;
  get('starter').onchange = () => { if (!started && sameRoster()) starterChoice = get('starter').value; };
  ['X','O'].forEach(mark => { get('name' + mark).oninput = () => {
    if (started || !sameRoster()) return;
    teamNames[mark] = get('name' + mark).value; render();
  }; });
  get('shuffle').onclick = () => { if (started || !sameRoster()) return; groups = splitRoster(members); render(); };
  get('configure').onclick = () => {
    if (!sameRoster()) return;
    started = false; game = createGame(starterChoice); get('setup').open = true; render(); get('starter').focus();
  };
  get('reset').onclick = () => {
    if (!sameRoster()) return;
    game = createGame(starterChoice); started = true; rosterNotice = false; get('setup').open = false;
    render(); get('correct').focus();
  };
  get('correct').onclick = () => {
    if (!sameRoster() || !started || !answer(game, true)) return;
    render(); const first = cells.find(button => !button.disabled); if (first) first.focus();
  };
  get('wrong').onclick = () => {
    if (!sameRoster() || !started || !answer(game, false)) return;
    render(); get('correct').focus();
  };
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
    if (event.key !== 'Tab') return;
    const items = Array.from(dialog.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), summary'))
      .filter(item => item.getClientRects().length > 0);
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  // Dedicated artwork, using the same nav/hall presentation as the other tools.
  const iconSrc = new URL('hall-boss-art-v1/guest_tic-tac-toe-icon-v1.webp?v=3cf4ed039e9f', document.currentScript ? document.currentScript.src : location.href).href;
  function attachIcon(image) {
    image.onerror = () => { image.hidden = true; };
    image.onload = () => { image.hidden = false; };
    image.src = iconSrc;
  }
  function install() {
    const nav = document.querySelector('header nav');
    if (nav && !get('open')) {
      const button = document.createElement('button');
      button.id = 'ttt-open'; button.type = 'button'; button.className = 'nb has-nic'; button.setAttribute('data-notr', '');
      button.innerHTML = '<img class="nic" alt="" draggable="false"><span class="ttt-nav-label"></span>';
      attachIcon(button.querySelector('img'));
      button.onclick = open;
      const tug = nav.querySelector('[data-v="tug"]');
      if (tug) tug.after(button); else nav.appendChild(button);
    }
    const tiles = document.querySelector('#v-hall .hgrp.g2 .htiles');
    if (tiles && !get('hall')) {
      const tile = document.createElement('button');
      tile.id = 'ttt-hall'; tile.type = 'button'; tile.className = 'htile'; tile.setAttribute('data-notr', '');
      tile.innerHTML = '<span class="hart" aria-hidden="true"><img alt="" draggable="false"></span><span class="hpill"></span>';
      attachIcon(tile.querySelector('img'));
      tile.onclick = open; tiles.appendChild(tile);
    }
    const trigger = get('open'), navLabel = trigger && trigger.querySelector('.ttt-nav-label');
    if (navLabel && navLabel.textContent !== text('title')) navLabel.textContent = text('title');
    const label = get('hall') && get('hall').querySelector('.hpill'); if (label && label.textContent !== text('title')) label.textContent = text('title');
  }
  install(); render();
  const hall = document.getElementById('v-hall');
  if (hall) new MutationObserver(install).observe(hall, {childList:true, subtree:true});
  const languageChanged = () => { install(); if (!dialog.hidden) render(); };
  new MutationObserver(languageChanged).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  new MutationObserver(languageChanged).observe(document.body, {attributes:true, attributeFilter:['class']});
  root.addEventListener('storage', event => { if (event.key === 'ch_lang') languageChanged(); });
})(typeof window === 'object' ? window : globalThis);
