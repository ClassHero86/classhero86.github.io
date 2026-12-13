/*! © 2026 getClassHero — 86 Studio. */
(function(root){
 'use strict';
 const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 function clean(v){v=v&&typeof v==='object'?v:{};return {homework:(Array.isArray(v.homework)?v.homework:[]).filter(x=>x&&typeof x.id==='string'&&typeof x.studentId==='string'&&typeof x.studentName==='string'&&typeof x.title==='string'&&x.title.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(x.startDate)).slice(0,5000).map(x=>({id:x.id.slice(0,80),studentId:x.studentId.slice(0,80),studentName:x.studentName.slice(0,80),title:x.title.trim().slice(0,120),startDate:x.startDate,rev:String(x.rev||'').slice(0,80),completedAt:typeof x.completedAt==='string'?x.completedAt.slice(0,40):''})),items:(Array.isArray(v.items)?v.items:[]).filter(x=>x&&typeof x.id==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&typeof x.text==='string'&&x.text.trim()).slice(0,200).map(x=>({id:x.id.slice(0,80),date:x.date,text:x.text.trim().slice(0,1000),rev:String(x.rev||'').slice(0,80),category:['notice','student','activity','other'].includes(x.category)?x.category:'other',studentId:typeof x.studentId==='string'?x.studentId.slice(0,80):'',studentName:typeof x.studentName==='string'?x.studentName.slice(0,80):'',status:['leave','early','late'].includes(x.status)?x.status:'',time:typeof x.time==='string'&&/^\d{2}:\d{2}$/.test(x.time)?x.time:''})),dismiss:v.dismiss&&typeof v.dismiss==='object'?{day:String(v.dismiss.day||''),signature:String(v.dismiss.signature||'')}:null};}
 const hasRecords=v=>{const data=clean(v);return data.items.length>0||data.homework.length>0;};
 const homeworkTitles=v=>[...new Set(clean(v).homework.map(x=>x.title.trim()).filter(Boolean))];
 const pending=(v,today)=>clean(v).homework.filter(x=>!x.completedAt&&x.startDate<=today);
 const dueSignature=(items,homework)=>JSON.stringify([signature(items),homework.map(x=>[x.id,x.title,x.startDate,x.studentId,x.studentName,x.rev])]);
 const signature=items=>JSON.stringify(items.map(x=>[x.id,x.date,x.text,x.rev,x.category||'other',x.studentId||'',x.studentName||'',x.status||'',x.time||'']));
 function preserve(input,output){if(output&&Array.isArray(output.rooms))output.rooms.forEach((r,i)=>{const original=input.rooms.find(x=>x.id===r.id)||input.rooms[i];if(original&&original.teacherMemos)r.teacherMemos=clean(original.teacherMemos);});return output;}
 if(typeof module==='object'&&module.exports)module.exports={day,clean,signature,preserve,pending,dueSignature,hasRecords,homeworkTitles};
 if(!root.document)return;
 let installed=false,dialog=null,mode='',shown=null,lastRoom='',returnFocus=null,sessionDismiss=new Set();
 const en=()=>document.documentElement.classList.contains('i18n-en');
 const t=(zh,english)=>en()?english:zh;
 const room=()=>typeof S==='object'?S:null;
 const writable=()=>!(typeof roNow==='function'&&roNow());
 // trial 可以用備忘；expired 全部鎖（SaaS 外殼 saas.js 提供 CH_EXPIRED）。鎖住時唔自動彈提醒；大廳入口照出，撳落去由外殼彈訂閱。
 const locked=()=>{try{return typeof root.CH_EXPIRED==='function'&&root.CH_EXPIRED()}catch(e){return false}};
 const state=()=>clean(room()?.teacherMemos);
 const element=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 function button(text,action,id){const b=element('button',text);b.type='button';b.className='nb';if(id)b.id=id;b.onclick=action;return b;}
 function close(){if(!dialog)return;dialog.remove();dialog=null;mode='';shown=null;if(returnFocus?.isConnected)returnFocus.focus();}
 function shell(title,nextMode){close();returnFocus=document.activeElement;mode=nextMode;dialog=element('section');dialog.id='memo-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','memo-title');const box=element('div');box.className='memo-box';const h=element('h2',title);h.id='memo-title';box.append(h);dialog.append(box);document.body.append(dialog);dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();if(mode==='reminder')dismiss();else close();}if(e.key==='Tab'){const a=[...dialog.querySelectorAll('button,input,textarea,select')].filter(x=>!x.disabled);const first=a[0],last=a[a.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});return box;}
 function persist(v){if(!room()||!writable())return false;room().teacherMemos=clean(v);save();return true;}

 function homeworkList(history=false,undoId=''){
  if(!room())return;
  const box=shell(t(history?'已收回紀錄':'欠交功課',history?'Collected history':'Missing homework'),'homework');
  box.append(button(t('今日備忘','Today’s memos'),()=>list(),'memo-homework-tab'));
  const add=button(t('新增欠交記錄','Add missing-homework record'),()=>homeworkEdit(),'hw-add');add.disabled=!writable();box.append(add,button(t(history?'返回待收':'查看已收回功課',history?'Back to pending':'View collected homework'),()=>homeworkList(!history),'hw-history'));
  if(undoId){const undo=button(t('撤銷剛才收回','Undo collection'),()=>completeHomework(undoId,false),'hw-undo');undo.disabled=!writable();box.append(undo);}
  const entries=state().homework.filter(x=>history?!!x.completedAt:!x.completedAt);
  homeworkRows(box,entries,history);
  if(!entries.length)box.append(element('p',t(history?'還沒有收回紀錄。':'沒有待收功課。',history?'No collected history yet.':'No homework awaiting collection.')));
  box.append(button(t('關閉','Close'),()=>{close();check();},'memo-close'));box.querySelector('button:not(:disabled)').focus();
 }
 function homeworkRows(box,entries,history){
  const groups=new Map();for(const item of entries){const key=JSON.stringify([item.title,item.startDate]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);}
  for(const group of groups.values()){
   const section=element('article');section.className='memo-row';section.append(element('h3',group[0].title),element('small',t('開始提醒：','Remind from: ')+group[0].startDate));
   for(const item of group){const row=element('div');row.className='hw-student-row';row.dataset.homeworkId=item.id;const current=(room().students||[]).find(x=>x.id===item.studentId);row.append(element('span',(current?.name||item.studentName)+(current?'':t('（已不在名冊）',' (no longer on roster)'))));const action=button(t(history?'改回待收':'已收回',history?'Mark pending':'Collected'),()=>completeHomework(item.id,!history));action.classList.add('hw-collect');action.disabled=!writable();row.append(action);if(!history){const edit=button(t('修改','Edit'),()=>homeworkEdit(item));edit.classList.add('hw-edit');edit.disabled=!writable();row.append(edit);}section.append(row);}
   box.append(section);
  }
 }
 function completeHomework(id,done){
  if(!writable())return;const v=state(),item=v.homework.find(x=>x.id===id);if(!item)return;
  const wasReminder=mode==='reminder';item.completedAt=done?new Date().toISOString():'';item.rev=crypto.randomUUID();
  const today=day(),notes=v.items.filter(x=>x.date===today),remaining=pending(v,today),sig=dueSignature(notes,remaining);
  if(done)v.dismiss={day:today,signature:sig};
  if(!persist(v))return;
  if(wasReminder&&done){
   if(!remaining.length&&!notes.length){close();return;}
   const container=document.getElementById('hw-reminder-list');if(container){container.replaceChildren();homeworkRows(container,remaining,false);}
   shown={room:room().id,day:today,signature:sig,key:room().id+'|'+today+'|'+sig};
   (container?.querySelector('button:not(:disabled)')||document.getElementById('memo-dismiss')).focus();
  }else if(!done){close();check();if(!dialog)list();}else homeworkList(false,id);
 }
 function homeworkEdit(item){
  if(!room()||!writable())return;
  const box=shell(t(item?'修改欠交紀錄':'記錄欠交功課',item?'Edit missing homework':'Record missing homework'),'homework-edit');
  const title=element('input');title.id='hw-title';title.maxLength=120;title.value=item?.title||'';const titleLabel=element('label',t('功課名稱','Assignment'));titleLabel.htmlFor=title.id;
  const date=element('input');date.id='hw-date';date.type='date';const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);date.value=item?.startDate||day(tomorrow);const dateLabel=element('label',t('開始提醒日期（未收回會每天再提醒）','Remind from (repeats daily until collected)'));dateLabel.htmlFor=date.id;
  box.append(titleLabel,title);
  const previousTitles=homeworkTitles(state());
  if(previousTitles.length){
   const previousLabel=element('label',t('選用這班以前的功課名稱','Choose a previous assignment for this class'));previousLabel.htmlFor='hw-previous-title';
   const previous=element('select');previous.id='hw-previous-title';previous.append(new Option(t('選擇名稱，或在上方輸入新名稱','Choose a title, or type a new one above'),''));
   for(const name of previousTitles)previous.append(new Option(name,name));
   previous.onchange=()=>{if(previous.value){title.value=previous.value;title.focus();}};
   box.append(previousLabel,previous);
  }
  box.append(dateLabel,date);
  const roster=room().students||[],checks=[];
  if(item)box.append(element('p',item.studentName));
  else if(!roster.length)box.append(element('p',t('這班還沒有學生，請先到班級新增學生。','This class has no students. Add students to the class first.')));
  else{
   const search=element('input');search.id='hw-search';search.type='search';search.placeholder=t('搜尋學生','Search students');search.setAttribute('aria-label',search.placeholder);box.append(search);
   box.append(button(t('全選','Select all'),()=>checks.forEach(x=>{x.input.checked=true;}),'hw-select-all'),button(t('清除','Clear'),()=>checks.forEach(x=>{x.input.checked=false;}),'hw-clear'));
   const group=element('fieldset');group.id='hw-students';group.append(element('legend',t('哪些學生欠交？','Who has not handed it in?')));
   for(const student of roster){const label=element('label');label.className='hw-choice';const input=element('input');input.type='checkbox';input.value=student.id;label.append(input,element('span',student.name));group.append(label);checks.push({student,input,label});}
   search.oninput=()=>checks.forEach(x=>{x.label.hidden=!x.student.name.toLowerCase().includes(search.value.toLowerCase());});box.append(group);
  }
  const error=element('p');error.id='hw-error';error.setAttribute('role','alert');box.append(error);
  const submit=button(t('儲存欠交紀錄','Save missing homework'),()=>{
   const selected=checks.filter(x=>x.input.checked);
   if(!title.value.trim()||!date.value||!date.validity.valid||(!item&&!selected.length)){error.textContent=t('請填寫功課、有效日期，並選擇學生。','Enter an assignment, a valid date and select students.');return;}
   const v=state();if(item){const target=v.homework.find(x=>x.id===item.id);if(!target)return;const changed=target.title!==title.value.trim()||target.startDate!==date.value;target.title=title.value.trim();target.startDate=date.value;if(changed)target.rev=crypto.randomUUID();}
   else{const additions=selected.filter(({student})=>!v.homework.some(x=>!x.completedAt&&x.studentId===student.id&&x.title===title.value.trim()&&x.startDate===date.value));if(v.homework.length+additions.length>5000){error.textContent=t('已達 5000 條紀錄上限。','The 5000-record limit has been reached.');return;}for(const {student} of additions)v.homework.push({id:crypto.randomUUID(),title:title.value.trim(),startDate:date.value,studentId:student.id,studentName:student.name,rev:crypto.randomUUID(),completedAt:''});}
   if(persist(v)){close();check();if(!dialog)list();}
  },'hw-save');submit.disabled=!item&&!roster.length;box.append(submit,button(t('取消','Cancel'),()=>list(),'hw-cancel'));title.focus();
 }


 const categories={homework:['功課追收','Homework follow-up'],notice:['通告','Notice'],student:['學生動態','Student update'],activity:['活動','Activity'],other:['其他','Other']};
 const categoryName=k=>categories[k||'other']?.[en()?1:0]||categories.other[en()?1:0];
 const statusName=k=>({leave:['請假','Leave'],early:['早退','Early departure'],late:['遲到','Late arrival']}[k]?.[en()?1:0]||'');
 function noteMeta(item){return [categoryName(item.category),item.studentName||t('全班','Whole class'),item.date,item.time,statusName(item.status)].filter(Boolean).join(' · ');}
 function noteRows(box,entries){for(const item of entries){const row=element('article');row.className='memo-row';row.append(element('strong',noteMeta(item)),element('p',item.text));const editButton=button(t('編輯','Edit'),()=>edit(item));const del=button(t('刪除','Delete'),()=>{if(!writable())return;const v=state();v.items=v.items.filter(x=>x.id!==item.id);if(persist(v))list(mode==='all');});editButton.disabled=del.disabled=!writable();row.append(editButton,del);box.append(row);}}
 function list(all=false){
  if(!room())return;const box=shell(t(all?'所有事項':'今日備忘',all?'All items':'Today’s memos'),all?'all':'today');
  const add=button(t('新增事項','Add item'),()=>newItem(),'memo-add');add.disabled=!writable();box.append(element('p',t('📌 在這裡記下今天要追收或要完成的事，開啟備忘或每天都會提醒你一次。','📌 Note what to chase or do today — you’ll be reminded when you open memos and once a day.')),add);if(all||hasRecords(state()))box.append(button(t(all?'今日備忘':'所有事項',all?'Today’s memos':'All items'),()=>list(!all),'memo-all'));
  const v=state(),notes=v.items.filter(x=>all||x.date===day()).sort((a,b)=>a.date.localeCompare(b.date));
  noteRows(box,notes);const homework=all?v.homework.filter(x=>!x.completedAt):pending(v,day());
  if(homework.length){box.append(element('h3',t('功課追收 · 未收回','Homework follow-up · Pending')));homeworkRows(box,homework,false);}
  if(all)box.append(button(t('管理功課追收','Manage homework follow-up'),()=>homeworkList(),'hw-manage'));
  if(!notes.length&&!homework.length)box.append(element('p',t(all?'還沒有事項。':'今天沒有待提醒事項。',all?'No items yet.':'Nothing due today.')));
  box.append(button(t('關閉','Close'),()=>{close();check();},'memo-close'));box.querySelector('button:not(:disabled)').focus();
 }
 function newItem(){const box=shell(t('新增事項','Add item'),'choose');for(const key of Object.keys(categories)){box.append(button(categoryName(key),()=>key==='homework'?homeworkEdit():edit(null,key),'memo-type-'+key));}box.append(button(t('取消','Cancel'),()=>list(),'memo-cancel'));box.querySelector('button').focus();}
 function edit(item,category=item?.category||'other'){
  if(!writable())return;const box=shell(t(item?'編輯事項':'新增事項',item?'Edit item':'Add item')+' · '+categoryName(category),'edit');
  const date=element('input');date.type='date';date.id='memo-date';date.value=item?.date||day();const dateLabel=element('label',t('提醒日期','Reminder date'));dateLabel.htmlFor=date.id;
  const select=element('select');select.id='memo-student';const roster=room().students||[];
  select.append(new Option(category==='student'?t('選擇學生','Choose student'):t('全班','Whole class'),''));
  for(const student of roster)select.append(new Option(student.name,student.id));
  if(item?.studentId&&!roster.some(x=>x.id===item.studentId))select.append(new Option(item.studentName+t('（已不在名冊）',' (no longer on roster)'),item.studentId));
  select.value=item?.studentId||'';const studentLabel=element('label',t('對象','For'));studentLabel.htmlFor=select.id;
  box.append(dateLabel,date,studentLabel,select);
  const status=element('select');status.id='memo-status';for(const k of ['leave','early','late'])status.append(new Option(statusName(k),k));status.value=item?.status||'leave';
  const time=element('input');time.type='time';time.id='memo-time';time.value=item?.time||'';
  if(category==='student'){const sl=element('label',t('學生動態','Student update'));sl.htmlFor=status.id;const tl=element('label',t('時間（選填）','Time (optional)'));tl.htmlFor=time.id;box.append(sl,status,tl,time);if(!roster.length&&!item?.studentId)box.append(element('p',t('請先到班級新增學生。','Add students to the class first.')));}
  const text=element('textarea');text.id='memo-text';text.maxLength=1000;text.rows=4;text.value=item?.text||'';const textLabel=element('label',category==='student'?t('簡短補充（選填）','Brief note (optional)'):t('內容','Note'));textLabel.htmlFor=text.id;
  const error=element('p');error.id='memo-error';error.setAttribute('role','alert');box.append(textLabel,text,error);
  box.append(button(t('儲存','Save'),()=>{
   if(!date.value||!date.validity.valid||(category==='student'&&!select.value)||(category!=='student'&&!text.value.trim())){error.textContent=t('請填寫有效日期、對象及必要內容。','Enter a valid date, recipient and required note.');return;}
   const v=state(),existing=item&&v.items.find(x=>x.id===item.id);if(!existing&&v.items.length>=200){error.textContent=t('最多可儲存 200 則事項。','Up to 200 items can be stored.');return;}
   const selected=roster.find(x=>x.id===select.value);const next={id:existing?.id||crypto.randomUUID(),date:date.value,text:text.value.trim()||(category==='student'?statusName(status.value):''),category,studentId:select.value,studentName:select.value?(selected?.name||item?.studentName||''):'',status:category==='student'?status.value:'',time:category==='student'?time.value:'',rev:existing?.rev||''};
   const comparable=x=>JSON.stringify({...x,rev:''});if(!existing||comparable(existing)!==comparable(next))next.rev=crypto.randomUUID();
   if(existing)v.items[v.items.indexOf(existing)]=next;else v.items.push(next);
   if(persist(v)){close();check();if(!dialog)list();}
  },'memo-save'),button(t('取消','Cancel'),()=>list(),'memo-cancel'));date.focus();
 }
 function dismiss(){if(!shown){close();return;}const captured=shown;if(room()?.id===captured.room){const v=state();v.dismiss={day:captured.day,signature:captured.signature};if(writable())persist(v);sessionDismiss.add(captured.key);}close();check();}
 function check(){if(locked())return;installEntry();const r=room();if(!r)return;if(lastRoom&&lastRoom!==r.id)close();lastRoom=r.id;if(dialog||document.hidden)return;const v=state(),today=day(),items=v.items.filter(x=>x.date===today),homework=pending(v,today);if(!items.length&&!homework.length)return;const sig=dueSignature(items,homework),key=r.id+'|'+today+'|'+sig;if(sessionDismiss.has(key)||(v.dismiss?.day===today&&v.dismiss.signature===sig))return;const other=document.getElementById('modal');if(other&&!other.classList.contains('hide'))return;const box=shell(t('今天的重要事項','Today’s important notes'),'reminder');shown={room:r.id,day:today,signature:sig,key};box.append(element('p',r.name||''));for(const item of items){box.append(element('strong',noteMeta(item)),element('p',item.text));}if(homework.length){box.append(element('h3',t('待收功課','Homework to collect')));const remainingList=element('div');remainingList.id='hw-reminder-list';homeworkRows(remainingList,homework,false);box.append(remainingList);box.append(button(t('管理欠交功課','Manage missing homework'),()=>homeworkList(),'hw-manage'));}box.append(button(t('知道了，今天不再提醒','Got it — dismiss today'),dismiss,'memo-dismiss'));box.lastChild.focus();}
 function installEntry(){const grid=document.querySelector('#v-hall .hgrp.g1 .htiles');if(grid&&!document.getElementById('memo-open')){const b=button('',()=>list(),'memo-open');b.className='htile';const icon=element('span');icon.className='hart';icon.setAttribute('aria-hidden','true');const image=element('img');image.src='hall-boss-art-v1/guest_teacher-memos-icon-v1.webp?v=8246dd124a95';image.alt='';image.style.cssText='width:100%;height:100%;object-fit:contain';icon.append(image);const name=element('span');name.className='hpill';b.append(icon,name);grid.append(b);}const b=document.getElementById('memo-open');if(b)b.querySelector('.hpill').textContent=t('老師備忘','Teacher memos');}
 function install(){if(installed||typeof root.normalize!=='function')return;installed=true;const original=root.normalize;root.normalize=function(input){return preserve(input,original.apply(this,arguments));};const renderOriginal=root.render;if(typeof renderOriginal==='function')root.render=function(){const result=renderOriginal.apply(this,arguments);queueMicrotask(check);return result;};setTimeout(check,0);}
 root.CH_MEMOS={install};
 // SaaS assigns CH_PRE before executing APPMAIN; wrap that assignment, not a late poll.
 let previous=root.CH_PRE;Object.defineProperty(root,'CH_PRE',{configurable:true,get(){return function(){if(typeof previous==='function')previous.apply(this,arguments);install();};},set(value){previous=value;}});
 const style=element('style');style.textContent='#memo-dialog{position:fixed;inset:0;z-index:2147483100;background:#0008;display:grid;place-items:center;padding:12px;box-sizing:border-box}.memo-box{width:min(560px,100%);max-height:85dvh;overflow:auto;background:var(--paper,#fff6df);color:var(--ink,#302619);border:3px solid var(--line,#302619);border-radius:18px;box-shadow:5px 6px 0 #302619;padding:20px;box-sizing:border-box;font:inherit}.memo-box button{min-height:44px;margin:5px}.memo-box input,.memo-box textarea,.memo-box select{display:block;width:100%;box-sizing:border-box;font:inherit;margin:8px 0 16px;padding:10px}.memo-box p{white-space:pre-wrap;overflow-wrap:anywhere}.memo-row{border-bottom:2px solid var(--line,#302619);padding:10px 0}.hw-student-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.hw-student-row>span{flex:1;min-width:100px}.memo-box .hw-choice{display:flex;align-items:center;min-height:44px;gap:10px}.memo-box .hw-choice[hidden]{display:none}.memo-box .hw-choice input{width:22px;margin:0}.memo-box fieldset{max-height:35vh;overflow:auto}.memo-box :focus-visible{outline:3px solid #da8300;outline-offset:3px}';document.head.append(style);
 setInterval(check,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
})(typeof window==='object'?window:globalThis);
