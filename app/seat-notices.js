/* Seat presentation boundary: reward producers always run synchronously. */
(()=>{
const label=(zh,en)=>L10N()?en:zh;
const list=()=>S.seatNotices||(S.seatNotices=[]);
const visible=()=>list().filter(n=>!n.dismissed);
function dismissAll(room=S){
 if(S!==room||roNow())return;
 for(const n of list())n.dismissed=true;
 save();document.getElementById('seatNoticePanel')?.remove();paint();
}
function add(data,rec,room=S){
 const n={...data,id:'sn-'+crypto.randomUUID()};
 (room.seatNotices||(room.seatNotices=[])).push(n);
 if(rec){(rec.seatNoticeIds||(rec.seatNoticeIds=[])).push(n.id)}
 save();paint();return n;
}
function remove(id){S.seatNotices=list().filter(n=>n.id!==id);save();paint()}
function paint(){
 let b=document.getElementById('seatNoticeSummary');
 const count=view==='seat'?visible().length:0;
 if(!count){if(b)b.remove();document.getElementById('seatNoticeDismissAll')?.remove();document.getElementById('seatNoticePanel')?.remove();return}
 const host=document.querySelector('#v-seat');if(!host)return;
 if(!b){b=document.createElement('button');b.id='seatNoticeSummary';b.className='nb';b.type='button';host.prepend(b);b.onclick=details}
 b.textContent='🔔 '+count+(L10N()?' notifications':' 個通知');
 b.setAttribute('aria-label',L10N()?'Open scoring summary':'打開計分摘要');
 b.setAttribute('aria-expanded',String(!!document.getElementById('seatNoticePanel')));
 let clear=document.getElementById('seatNoticeDismissAll');
 if(!clear){clear=document.createElement('button');clear.id='seatNoticeDismissAll';clear.type='button';clear.className='nb';clear.style.cssText='margin:0 0 3px 5px;padding:2px 8px;font-size:12px;min-height:0';b.after(clear)}
 clear.textContent=label('關閉所有通知','Dismiss all notifications');clear.hidden=!visible().length;clear.disabled=roNow();clear.onclick=()=>dismissAll();
}
function details(){
 document.getElementById('seatNoticePanel')?.remove();
 if(view!=='seat'||!visible().length){paint();return}
 const room=S,p=document.createElement('section');p.id='seatNoticePanel';p.dataset.room=room.id;p.setAttribute('aria-label',label('計分摘要','Scoring summary'));
 p.style.cssText='position:fixed;right:12px;top:70px;max-height:70vh;overflow:auto;width:min(360px,90vw);z-index:900;background:#211636;color:white;border:1px solid #8e78aa;border-radius:12px;padding:12px';
 const h=document.createElement('b');h.textContent=label('計分摘要','Scoring summary');p.append(h);
 const close=document.createElement('button');close.className='nb';close.textContent=L10N()?'Close':'關閉';close.onclick=()=>{p.remove();paint();document.getElementById('seatNoticeSummary')?.focus()};p.append(close);
 if(visible().length){const clear=document.createElement('button');clear.type='button';clear.className='nb';clear.textContent=label('關閉所有通知','Dismiss all notifications');clear.disabled=roNow();clear.onclick=()=>dismissAll(room);p.append(clear)}
 for(const n of visible()){
  const row=document.createElement('div');row.style.cssText='padding:8px 0;border-top:1px solid #ffffff25';
  const text=document.createElement('p');text.textContent=n.kind==='job'?(S.students.find(s=>s.id===n.sid)?.name||'')+' · '+label('選擇職業','Choose a job'):LoUI(n.text);row.append(text);
  const b=document.createElement('button');b.className='nb';b.textContent=n.kind==='event'||n.kind==='job'?(L10N()?'Review':'處理'):(L10N()?'Dismiss':'移除');
  b.onclick=()=>{
   if(S!==room){p.remove();return}
   if(n.kind!=='event'&&n.kind!=='job'){remove(n.id);details();return}
   p.remove();
   if(n.kind==='job'){
    const st=S.students.find(s=>s.id===n.sid);if(!st||st.br){remove(n.id);return}
    jobModal(st,()=>{if(st.br){pendingJob=pendingJob.filter(id=>id!==st.id);remove(n.id)}});
    document.querySelector('#modal .box')?.addEventListener('click',e=>{if(S!==room)e.stopImmediatePropagation()},true);
   }else{
    const st=S.students.find(s=>s.id===n.sid);
    advShow({...n.event,st,el:null,seatQuestionPick:n.questionPick,seatQuestion:n.question});
    // Only a teacher's outcome consumes the descriptor. Backdrop/close preserves it.
    const box=document.querySelector('#modal .box');
    box?.addEventListener('click',e=>{
     if(S!==room){e.stopImmediatePropagation();return}
     const b=e.target.closest('button');if(!b||b.id==='evqA'||b.id==='advAns'||b.classList.contains('adv-qa'))return;
     if(!/^(evq[YN]|adv(Yes|No|Qy|Qn|Kr|Ok|Go))$/.test(b.id)&&!b.classList.contains('adv-kb'))return;
     if(!list().some(x=>x.id===n.id)){e.stopImmediatePropagation();return}
     const previous=mgTop();remove(n.id);
     box.addEventListener('click',()=>{const rec=mgTop();if(rec&&rec!==previous)rec.seatResolved=n},{once:true});
    },true);
   }
   paint();
  };row.append(b);p.append(row);
 }
 document.body.append(p);paint();close.focus();
}
const card=advCard;advCard=function(o){
 if(view!=='seat')return card.apply(this,arguments);
 const {st,el,rec,...event}=o;
 if(o.qz)event.qz={...o.qz}; // Arrays carry oral/u/msg properties; JSON arrays would discard them.
 const interactive=!!o.qz||!!o.ia||o.k==='quiet'||o.k==='circus';
 const frozen={};if(o.k==='slime'){const q=window.__seatQuizPick();frozen.questionPick=q.pick;frozen.question=q.question}
 add({kind:interactive?'event':'info',sid:st?.id,text:(o.nm?o.nm+'：':'')+(o.t||''),...(interactive?{event,...frozen}: {})},advRec);
};
const nc=nqCard;nqCard=function(o){if(view!=='seat')return nc.apply(this,arguments);add({kind:'info',text:[o.ic,o.t,o.s].filter(Boolean).join(' ')},mgTop())};
const badges=bdFlush;bdFlush=function(){if(view!=='seat')return badges.apply(this,arguments);for(const x of bdQ.splice(0)){
 const room=DB.rooms.find(r=>r.students.includes(x.st));if(!room)continue;
 const rec=[...undoStack].reverse().find(r=>r.rid===room.id&&r.bdNew?.some(b=>b.sid===x.st.id&&b.bid===x.b.id));
 add({kind:'info',text:(x.b.ic||'🏅')+' '+x.st.name+' 獲得徽章『'+x.b.n+'』',sid:x.st.id,bid:x.b.id},rec,room);
}};
const na=nqAdd;nqAdd=function(o,front){if(view!=='seat')return na.apply(this,arguments);
 if(o.k==='job'){if(!list().some(n=>n.kind==='job'&&n.sid===o.sid))add({kind:'job',sid:o.sid,text:(nqStu(o.sid)?.name||'')+' · '+(L10N()?'Choose a job':'選擇職業')},mgTop());return}
 if(o.k==='evo'){const st=nqStu(o.sid);if(st)add({kind:'info',text:st.name+' · '+stageName(st)},mgTop());return}
 if(o.k==='info'){add({kind:'info',text:label('可在設定中選擇慶祝效果','Celebration effects are available in settings')});return}
 return na.apply(this,arguments);
};
const tt=toast;toast=function(t){if(view==='seat'){add({kind:'info',text:String(t)},seatAwardDepth?mgTop():null);return}return tt.apply(this,arguments)};
const cf=confetti;confetti=function(){if(view==='seat')return;return cf.apply(this,arguments)};
const lf=lvUpFx;lvUpFx=function(el,st){if(view==='seat'){add({kind:'info',text:st.name+' · Lv.'+lvOf(st.exp).lv},mgTop());return}return lf.apply(this,arguments)};
// wxDaily 已由主程式移除時跳過（避免 ReferenceError 令後面 hook 全死）
if(typeof wxDaily==='function'){const daily=wxDaily;wxDaily=function(){if(view!=='seat')return daily.apply(this,arguments);if(!advOn())return;const w=wxS(),key=w.day+'#'+w.dn;if(w.seen===key||wxSeenRO===key)return;if(roNow())wxSeenRO=key;else w.seen=key;add({kind:'info',text:WX[w.id].ic+' '+WX[w.id].n+' · '+WX[w.id].fx})};}
const rr=render;render=function(){const panel=document.getElementById('seatNoticePanel'),keep=panel&&panel.dataset.room===S.id&&view==='seat';const r=rr.apply(this,arguments);panel?.remove();paint();if(keep)details();return r};
const rs=renderSeat;renderSeat=function(){const r=rs.apply(this,arguments);paint();return r};
const un=undo;undo=function(){const rec=mgTop(),room=rec&&DB.rooms.find(r=>r.id===rec.rid),r=un.apply(this,arguments);if(r&&room){if(rec.seatNoticeIds)room.seatNotices=(room.seatNotices||[]).filter(n=>!rec.seatNoticeIds.includes(n.id));if(rec.seatResolved)(room.seatNotices||(room.seatNotices=[])).push(rec.seatResolved);save();paint()}return r};
let language=L10N();setInterval(()=>{if(language===L10N())return;language=L10N();const open=!!document.getElementById('seatNoticePanel');paint();if(open)details()},200);
const changeLanguage=window.__i18n?.set;if(changeLanguage)window.__i18n.set=function(){if(document.getElementById('seatNoticePanel'))sessionStorage.setItem('seat-summary-language',S.id);return changeLanguage.apply(this,arguments)};
// Whole-class deductions use the same rule, history and Undo path as individual deductions.
function classDeduct(){
 if(roNow()||!S.students.length)return;
 const room=S;
 modal('<h2>'+label('全班扣分','Deduct from whole class')+'</h2><p>'+label('套用至這班全部學生，包括尚未入座的學生。','Applies to every student in this class, including unseated students.')+'</p><label>'+label('扣分原因','Deduction reason')+' <select id="classDeductRule"></select></label><p id="classDeductSummary"></p><button class="nb" id="classDeductCancel">'+label('取消','Cancel')+'</button> <button class="nb" id="classDeductApply">'+label('套用全班扣分','Apply class deduction')+'</button>',()=>{
  const select=document.getElementById('classDeductRule'),apply=document.getElementById('classDeductApply');
  room.pens.forEach((r,i)=>select.add(new Option(r.n+' −'+r.e,String(i))));
  select.value=String(Math.min(actP,room.pens.length-1));
  const update=()=>{const rule=room.pens[+select.value],valid=rule&&Number.isFinite(+rule.e)&&+rule.e>0;
   apply.disabled=!valid||roNow();
   document.getElementById('classDeductSummary').textContent=!valid?label('請先設定扣分項目','Set up a deduction rule first'):room.penNoScore?label('目前設定為只記錄行為，不扣分數或金幣。','Current setting: record behaviour only, without deducting points or coins.'):label('全班 '+room.students.length+' 人，每人扣 '+rule.e+' 分。','All '+room.students.length+' students: deduct '+rule.e+' points each.');};
  select.onchange=update;update();
  document.getElementById('classDeductCancel').onclick=closeM;
  apply.onclick=()=>{
   if(S!==room||roNow()||apply.disabled)return;
   const index=+select.value,rule=room.pens[index];if(!rule||!Number.isFinite(+rule.e)||+rule.e<=0)return;
   apply.disabled=true;const previous=actP;actP=index;closeM();
   try{awardMany(room.students.slice(),-Number(rule.e),label('全班扣分：','Class deduction: ')+rule.n)}finally{actP=previous;render()}
  };
 });
}
const dock=renderDock;renderDock=function(){
 const result=dock.apply(this,arguments);
 if((view==='seat'&&!seatEdit)||view==='class'){
  const host=document.getElementById('dock');
  if(host){
   let all=host.querySelector('#allBtn');
   if(!all){all=document.createElement('button');all.type='button';all.id='allBtn';all.className='nb';const before=host.querySelector('#classDeductOpen,#undoBtn');if(before)before.before(all);else host.append(all)}
   const reward=S.rewards[actR];
   all.textContent=label('全班加分','Award whole class')+(reward?' +'+reward.e:'');
   all.disabled=roNow()||!S.students.length||!reward;
   all.onclick=()=>{
    if(roNow()||!S.students.length)return;
    const current=S.rewards[actR];if(!current||!Number.isFinite(+current.e)||+current.e<0)return;
    const students=S.students.slice(),previous=mgTop(),snapshots=new Map(students.map(st=>[st.id,{exp:st.exp,coins:st.coins,stk:st.stk,day:st.day,dn:st.dn,tot:st.tot,wk:st.wk?{...st.wk}:null,petExp:st.pet?st.pet.exp:undefined}]));
    awardMany(students,Number(current.e),label('全班 ','Whole class ')+current.n);
    const record=mgTop();if(record&&record!==previous&&record.rid===S.id)for(const entry of record.list||[]){const snap=snapshots.get(entry.id);if(snap)entry.snap=snap}
    render();
   };
  }
  if(host&&!document.getElementById('classDeductOpen')){
   const button=document.createElement('button');button.type='button';button.id='classDeductOpen';button.className='nb';button.textContent=label('全班扣分','Deduct whole class');button.disabled=roNow()||!S.students.length;button.onclick=classDeduct;
   const before=host.querySelector('#undoBtn');if(before)before.before(button);else host.append(button);
  }
 }
 return result;
};
renderDock();
paint();
if(sessionStorage.getItem('seat-summary-language')===S.id){sessionStorage.removeItem('seat-summary-language');if(view==='seat')details()}
})();
