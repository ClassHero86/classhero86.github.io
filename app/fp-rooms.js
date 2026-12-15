/* Lock Free editing to the cloud-selected array position. Room IDs on older
   backups may be missing or duplicated. Preserve unselected JSON verbatim. */
(() => {
  'use strict';
  const api = () => window.CHRoomEngine;
  const data = () => api()?.data();
  const free = () => window.CHPlan.isFree();
  const tr = (zh,en) => window.CHPlan.en() ? en : zh;
  const clone = value => JSON.parse(JSON.stringify(value));
  let active = null, cloud = null, snapshots = null, archived, prompt, saving = false;
  let initialized = false, ready = false, count = 0, draft = null;
  const pending = () => free() && active === null;
  const limit = 60;

  // Called by store.load before it can retry offline edits or normalize a room.
  async function bind(rec) {
    if (!free()) return;
    cloud = rec && clone(rec.data);
    if (cloud && !cloud.rooms?.length) throw Error(tr('雲端班級資料不完整。','Incomplete class data.'));
    const rooms = cloud?.rooms || [];
    active = 0;
    if (rooms.length > 1) {
      const {data: index, error} = await window.CH.api.sb.rpc('free_room');
      if (error || (index !== null && (!Number.isInteger(index) || !rooms[index]))) {
        throw Error(tr('未能核實免費班級，請重新載入。','Could not verify your Free class. Please reload.'));
      }
      active = index;
      if (index !== null) rec.data.cur = index;
    }
    initialized = true;
  }

  function valid(db) {
    const rooms = cloud?.rooms;
    const r = db?.rooms?.[active];
    return initialized && active !== null && db?.cur === active &&
      db.rooms?.length === (rooms?.length || 1) &&
      Array.isArray(r?.students) && r.students.length <= limit &&
      (!rooms?.[active]?.id || r.id === rooms[active].id);
  }

  // Run for every path, including direct saves from setup, offline recovery
  // and conflict handling. Never silently trim an old draft from a Pro account.
  function payload(db) {
    if (!free()) return db;
    if (draft || !valid(db)) return null;
    const result = {...db, rooms: db.rooms.map((r,i) => i === active ? r : cloud.rooms[i])};
    // JSON null, [] and an absent key are distinct legacy cloud representations.
    if (!cloud) result.arch = [];
    else if (Object.hasOwn(cloud,'arch')) result.arch = cloud.arch;
    else delete result.arch;
    return result;
  }

  function canRetry(db) {
    if (!free()) return true;
    const filtered = payload(db);
    return !!filtered && JSON.stringify(filtered.rooms) === JSON.stringify(db.rooms) &&
      JSON.stringify(filtered.arch) === JSON.stringify(db.arch);
  }

  function download(db,name) {
    const link = node('a');
    link.download = 'ClassHero-' + name.replace(/[^a-z0-9_\-\u3400-\u9fff]/gi,'_') + '.json';
    link.href = URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href),30000);
  }

  function holdDraft(db) {
    if (draft) return;
    draft = db;
    if (ready) showDraft();
  }

  function showDraft() {
    dialog(tr('這部裝置有未同步的資料','Unsynced changes on this device'),
      tr('雲端版本或方案已改變。請先匯出本機備份。載入雲端版本會捨棄本機尚未同步的修改。',
        'Your plan or cloud copy has changed. Export a backup first. Loading the cloud copy discards unsynced edits on this device.'));
    actions(button(tr('匯出本機備份','Export local backup'),()=>download(draft,'unsynced'),'primary'),
      button(tr('重新核實','Check again'),()=>location.reload()),
      button(tr('捨棄本機修改並重新載入','Discard local edits and reload'),()=>{
        if (confirm(tr('確定捨棄未同步的修改？','Discard unsynced edits?'))) {
          window.store.dropPending(); location.reload();
        }
      }));
  }
  const button = (title, onClick, cls='') => {
    const b = node('button',title,cls);
    b.type='button';
    b.onclick=onClick;
    return b;
  };
  function node(tag,text,cls='') {
    const n = document.createElement(tag);
    if (text!==undefined) n.textContent=text;
    n.className=cls;
    return n;
  }
  const studentCount = r => tr(r.students.length+' 位學生',r.students.length+' students');
  function close() {
    if (prompt) { prompt.close(); prompt.remove(); prompt=null; }
  }
  function dialog(title,desc) {
    close();
    const d=node('dialog'); d.id='fpRooms'; d.setAttribute('aria-labelledby','fpRoomTitle');
    const h=node('h2',title); h.id='fpRoomTitle';
    d.append(h,node('p',desc));
    d.oncancel=e=>{if (pending() || draft || saving) e.preventDefault();};
    d.onclose=()=>{if (prompt===d) prompt=null;d.remove();};
    document.body.append(d);
    prompt=d;
    return d;
  }
  const style=node('style',`
    #fpRooms{position:fixed;inset:0;width:min(94vw,530px);max-width:94vw;max-height:88dvh;font:16px/1.55 system-ui,sans-serif;margin:auto;padding:clamp(17px,4vw,29px);overflow:auto;overscroll-behavior:contain;text-align:left;box-sizing:border-box;background:#fffdf5;color:#103e3a;border:0;border-radius:24px;box-shadow:0 22px 60px #08292540}
    #fpRooms::backdrop{background:#092c2bcc;backdrop-filter:blur(3px)}
    #fpRooms h2{margin:0;font-size:24px;line-height:1.35;overflow-wrap:anywhere;color:inherit;text-align:left}
    #fpRooms p{margin:10px 0 18px;color:#45625c;font-size:15px}
    #fpRooms button,#fpRooms input{box-sizing:border-box;min-height:43px;padding:10px 14px;font:700 15px/1.45 system-ui,sans-serif;letter-spacing:normal;border-radius:13px;border:1px solid #bbd3cc;color:#103e3a;background:#fff;white-space:normal;overflow-wrap:anywhere;box-shadow:none;flex:0 1 auto}
    #fpRooms button{cursor:pointer}
    #fpRooms button:hover{border-color:#103e3a}
    #fpRooms button:focus-visible,#fpRooms input:focus-visible{outline:3px solid #1f7b70;outline-offset:3px}
    #fpRooms button.primary{background:#103e3a;color:white;border:0}
    #fpRooms button.gold{background:#ffdb68;border:0}
    #fpRooms .fpRow,#fpRooms .fpActions{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:0;padding:14px 0;border-top:1px solid #dce5df}
    #fpRooms .fpActions{justify-content:flex-end;padding-bottom:0}
    #fpRooms .fpRow>div{flex:1 1 170px;overflow-wrap:anywhere}
    #fpRooms small{display:block;margin-top:3px;color:#45625c;font-size:14px}
    #fpRooms input{width:100%;margin:8px 0}
    #fpRooms table{border-collapse:collapse;table-layout:fixed;width:100%;font-size:15px;background:transparent;color:#103e3a}
    #fpRooms td,#fpRooms th{padding:7px 3px;border:none;border-bottom:1px solid #dce5df;overflow-wrap:anywhere;color:inherit;background:transparent;text-align:right}
    #fpRooms td:first-child,#fpRooms th:first-child{text-align:left;width:47%}
    #fpRooms .fpRecords{max-height:43dvh;overflow-y:auto}
  `);
  document.head.append(style);
  const actions = (...buttons) => {
    const bar=node('div',undefined,'fpActions');
    bar.append(...buttons);
    prompt.append(bar);
    prompt.showModal();
  };
  const up=()=>window.CHPlan.upsell('rooms');
  async function choose(i) {
    if (saving || !pending() || !data()?.rooms[i]) return;
    saving = true;
    prompt.querySelectorAll('button').forEach(b=>b.disabled=true);
    try {
      const {data: index,error} = await window.CH.api.sb.rpc('free_room', {
        p_index:i, p_version:window.store.version
      });
      if (error || index !== i || !pending()) throw Error('Selection has changed');
      active = index;
    } catch {
      dialog(tr('未能確認班級','Could not confirm your class'),
        tr('連線中斷，或其他裝置已更新班級。請重新載入以核實選擇。',
          'The connection failed or another device changed your classes. Reload to verify your selection.'));
      actions(button(tr('重新載入','Reload'),()=>location.reload(),'primary'));
      return;
    } finally {
      saving = false;
    }
    close();
    count = data().rooms[i].students.length + 1;
    api().use(i);
    if (data().rooms[i].students.length > limit) manager();
  }
  function confirmRoom(i) {
    const r = data().rooms[i];
    dialog(tr('繼續使用「'+r.name+'」？','Keep '+r.name+' active?'),
      tr('這項選擇會同步至所有裝置，免費期間不能更改。其他班級可隨時檢視和匯出。升級 Pro 即可編輯所有班級。',
         'This selection applies across devices and stays fixed on Free. View or export other classes anytime. Pro restores editing for all classes.') +
         (r.students.length > limit ? ' '+limitMessage() : ''));
    actions(button(tr('重新選擇','Back'),manager),button(tr('確認保留這班','Confirm class'),()=>choose(i),'primary'));
  }
  function exportClass(r) {
    const src=data();
    const original=cloud?.rooms?.[src.rooms.indexOf(r)];
    const backup={v:3,build:src.build,ts:Date.now(),cur:0,rooms:[original || r],arch:[]};
    download(backup,r.name || 'class');
  }
  function limitMessage() {
    return tr('這班超過免費上限 60 人。請先匯出備份，再從學生資料頁移除多出的學生。人數降至 60 人後才會同步。也可升級 Pro 保留全班。',
      'This class exceeds the Free limit of 60 students. Export a backup, then remove students from their profiles. Sync resumes at 60 students. Upgrade to Pro to keep the whole class.');
  }
  function readonly(r) {
    const d=dialog(r.name,tr('唯讀班級 · ','Read-only class · ')+studentCount(r));
    const pane=node('div',undefined,'fpRecords');
    const tab=node('table'), head=node('tr');
    for (const name of [tr('學生','Student'),tr('經驗','XP'),tr('金幣','Coins')])head.append(node('th',name));
    tab.append(head);
    for (const st of r.students) {
      if (!st || typeof st !== 'object') continue;
      const row=node('tr');
      row.append(node('td',st.name),node('td',st.exp||0),node('td',st.coins||0));
      tab.append(row);
    }
    pane.append(tab);d.append(pane);
    actions(button(tr('返回','Back'),manager),button(tr('匯出班級備份','Export backup'),()=>exportClass(r),'primary'),
      button(tr('查看 Pro','View Pro'),up,'gold'));
  }
  function rename(r) {
    const d=dialog(tr('班級名稱','Class name'),studentCount(r));
    const input=node('input');input.value=r.name;input.maxLength=30;
    input.setAttribute('aria-label',tr('班級名稱','Class name'));
    d.append(input);
    const apply=()=>{
      const v=input.value.trim();
      if (!v || !free() || data().rooms[active]!==r) {input.focus();return;}
      api().rename(v);
      manager();
    };
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();apply();}};
    actions(button(tr('取消','Cancel'),manager),button(tr('儲存','Save'),apply,'primary'));
    input.select();
  }
  function manager() {
    if (!free() || !ready || !data()) return false;
    if (draft) { showDraft(); return true; }
    const select=pending(), over=count>limit;
    const d=dialog(select?tr('選一班繼續免費使用','Choose your Free class'):tr('我的班級','My classes'),
      select?tr('選一班繼續編輯，最多 60 位學生。其他班級可隨時檢視及匯出，學生進度和獎勵全部保留。',
        'Keep editing one class of up to 60 students. View or export other classes anytime. All progress and rewards are kept.'):
        over?limitMessage():tr('免費版可編輯一班，最多 60 位學生。Pro 可編輯所有班級。','Free includes one editable class of up to 60 students. Pro keeps every class editable.'));
    function addRow(r,i) {
      const row=node('div',undefined,'fpRow'),info=node('div');
      const archived = i < 0;
      const label = archived ? tr(' · 已封存',' · Archived') : select ? '' :
        i===active ? (over ? tr(' · 超過上限',' · Over limit') : tr(' · 可編輯',' · Editable')) : tr(' · 唯讀',' · Read only');
      info.append(node('strong',r.name),node('small',studentCount(r)+label));
      row.append(info);
      if (select && !archived) row.append(button(tr('選這班','Select'),()=>confirmRoom(i),'primary'));
      if (i===active && !over) {
        row.append(button(tr('重新命名','Rename'),()=>rename(r)));
        row.append(button(tr('貼上名單','Paste roster'),()=>{close();document.getElementById('btnAdd')?.click();},'primary'));
      } else row.append(button(tr('檢視與匯出','View & export'),()=>readonly(r)));
      d.append(row);
    }
    data().rooms.forEach(addRow);
    // normalize() drops archived copies sharing an ID with an active room.
    // Pass the original object through to export, including duplicate IDs.
    if (Array.isArray(cloud?.arch)) {
      cloud.arch.forEach(r=>{if (Array.isArray(r?.students)) addRow(r,-1);});
    }
    if (!select) {
      const add=button(tr('新增或匯入班級 · Pro','Add or import a class · Pro'),up,'gold');add.id='fpAddRoom';
      actions(button(over?tr('返回班級','Back to class'):tr('關閉','Close'),close),add);
    } else actions(button(tr('我的帳戶','Account'),()=>window.CH.accountPage()),
      button(tr('保留多班編輯 · Pro','Keep all classes editable · Pro'),up,'gold'));
    return true;
  }

  function refresh() {
    const db=data();
    if (!ready || !free() || !db) return;
    if (!initialized) { location.reload(); return; }
    if (snapshots && db.rooms.length === 1 && active === 0) {
      // A confirmed single-class reset keeps the cloud identity and archives.
      db.rooms[0].id = snapshots[0].id;
      db.arch = clone(archived);
    }
    snapshots=clone(db.rooms);
    archived=clone(db.arch || []);
    count=db.rooms[active]?.students.length || 0;
    if (draft || pending() || count>limit) manager();
  }

  function install() {
    ready = true;
    if (draft) { showDraft(); return; }
    refresh();
  }

  // Keep locked classes intact even when app-wide settings run bulk operations.
  function blockSave() {
    if (!free()) return false;
    if (!initialized) { location.reload(); return true; }
    const db=data();
    if (!ready || draft || !snapshots || pending() || db.cur!==active ||
        db.rooms.length!==snapshots.length || db.rooms.some((r,i)=>r.id!==snapshots[i].id)) return true;
    db.rooms.forEach((r,i)=>{
      if (i!==active && JSON.stringify(r)!==JSON.stringify(snapshots[i])) db.rooms[i]=clone(snapshots[i]);
    });
    if (JSON.stringify(db.arch || [])!==JSON.stringify(archived)) db.arch=clone(archived);
    const n=db.rooms[active].students.length;
    if (n>limit && n>=count) {
      if (!prompt) {
        if (count<=limit) {
          dialog(tr('免費版最多 60 位學生','Up to 60 students on Free'),
            tr('未有加入學生。請縮短名單後再試，或升級 Pro。','No students were added. Shorten the roster and try again, or upgrade to Pro.'));
          actions(button(tr('返回','Back'),close),button(tr('查看 Pro','View Pro'),up,'gold'));
        } else manager();
      }
      return true;
    }
    count=n;
    return false;
  }

  function blockExtra() {
    if (!free()) return false;
    up();return true;
  }
  function resume() {
    if (!ready || prompt) return;
    if (draft) showDraft();
    else if (pending()) manager();
  }
  window.CHRooms={bind, install, refresh, manager, blockSave, blockExtra, payload, canRetry, holdDraft,
    close, resume, pending, get ready(){return ready;},
    blockReset:()=>free() && (data().rooms.length>1 || count>limit) && manager(),
    viewInstead(i){
      const r=data().rooms[i];
      if (!free() || !r || active===i)return false;
      if (pending()) manager(); else readonly(r);
      return true;
    }
  };
})();
