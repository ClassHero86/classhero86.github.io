// Local plan preview. Generate feedback from the selected student's records only.
(() => {
  const T=(zh,en)=>window.CHPlan.en()?en:zh;
  const days=n=>n+(n===1?' day':' days');
  const times=n=>n===1?'once':n===2?'twice':n+' times';
  const dated=d=>/^\d{4}-\d{2}-\d{2}$/.test(d);
  function text(st,room,mode,{wkD,wkH,wkE,trendOf,lvOf,Lo,hwRule,stageName,petName,BRI,brN}){
    const parts=[], full=mode==='full';
    // Missing roll calls for this student are not absences.
    const marks=Object.entries(st.att||{}).filter(([d,v])=>dated(d)&&['p','l','a'].includes(v)).sort();
    if(marks.length){
      const n=marks.length, present=marks.filter(([,v])=>v!=='a').length;
      const late=marks.filter(([,v])=>v==='l').length;
      const last=marks[n-1][0], rate=Math.round(100*present/n);
      parts.push(T(`截至 ${last}，有點名紀錄的 ${n} 天中出席了 ${present} 天（${rate}%）`+(late?`，其中遲到 ${late} 次`:''),
        `As of ${last}, attendance was ${present} of ${days(n)} recorded (${rate}%)`+(late?`, with ${late} late arrival${late===1?'':'s'}`:'')));
    }
    const help=wkH(st), week=wkD(st);
    if(dated(st.day)&&st.dn>0)
      parts.push(T(`${st.day} 有 ${st.dn} 次課堂參與紀錄`,`Participated in class ${times(st.dn)} on ${st.day}`));
    else if(week) parts.push(T(`本週有 ${week} 天參與課堂活動`,`Participated on ${days(week)} this week`));
    else if(st.tot>0) parts.push(T(`累計有 ${st.tot} 天參與課堂活動`,`Participated in class on ${days(st.tot)} in total`));
    if(help) parts.push(T(`本週在課堂活動中送了 ${help} 次金幣給同學`,`Shared classroom coins with classmates ${times(help)} this week`));

    const hw=(room.homework||[]).filter(x=>x.studentId===st.id&&dated(x.date)&&(!x.classId||x.classId===room.id));
    const pending=hw.filter(x=>x.status==='open');
    if(pending.length){
      const latest=pending.slice().sort((a,b)=>b.date.localeCompare(a.date))[0];
      const name=latest.name?'「'+latest.name+'」':'';
      parts.push(T(`尚有 ${pending.length} 份功課待交，最近一份${name}於 ${latest.date} 記錄`,
        `${pending.length} assignment${pending.length===1?' is':'s are'} still open. Latest entry${latest.name?' “'+latest.name+'”':''} on ${latest.date}`));
    }
    const done=hw.filter(x=>x.status==='handedin');
    if(done.length){
      const last=done.map(x=>x.handedInDate).filter(dated).sort().pop();
      parts.push(T(`已補交 ${done.length} 份功課`+(last?'，最近補交日期為 '+last:''),
        `Turned in ${done.length} previously missing assignment${done.length===1?'':'s'}`+(last?', most recently on '+last:'')));
    }
    // Homework has its own current status. Do not repeat its original penalty.
    const entries=(room.penLog||[]).filter(x=>x.id===st.id&&x.n&&dated(x.d)&&
      !hwRule(x)&&!(room.pens||[]).some(p=>p.n===x.n&&hwRule(p))).sort((a,b)=>b.d.localeCompare(a.d));
    for(const label of [...new Set(entries.map(x=>x.n))].slice(0,full?3:1)){
      const rows=entries.filter(x=>x.n===label), name=Lo(label);
      parts.push(T(`「${name}」有 ${rows.length} 次紀錄，最近一次為 ${rows[0].d}`,
        `“${name}” was recorded ${times(rows.length)}, most recently on ${rows[0].d}`));
    }
    if(!parts.length) parts.push(T('未有足夠紀錄','Not enough records yet'));
    if(full){
      const trend=trendOf(st);
      if(st.tot>0&&((dated(st.day)&&st.dn>0)||week)) parts.push(T(`累計參與 ${st.tot} 天`,`Total participation: ${days(st.tot)}`));
      if(st.exp>0||wkE(st)){
        const branch=BRI(st.br), role=Lo(stageName(st))+(branch?' · '+Lo(brN(st,branch)):'');
        parts.push(T(`課堂角色「${role}」等級 ${lvOf(st.exp).lv}，累計 ${st.exp} 分，本週 ${wkE(st)} 分`,
          `Class character “${role}” is at level ${lvOf(st.exp).lv}, with ${st.exp} points in total and ${wkE(st)} this week`));
      }
      if(st.pet) parts.push(T(`正在飼養「${Lo(petName(st))}」`,`Raising the pet “${Lo(petName(st))}”`));
      if(st.gen>0) parts.push(T(`完成了 ${st.gen} 次傳承轉生`,`Completed ${st.gen} legacy rebirth${st.gen===1?'':'s'}`));
      if(trend) parts.push(T(`近 ${trend.weeks} 週前後兩段的每週平均分為 ${trend.early} 及 ${trend.late}`,
        `Average points per week over the last ${trend.weeks} weeks: ${trend.early} in the first half and ${trend.late} in the second`));
    }
    return st.name+T('：',': ')+parts.join(T('。','. '))+T('。','.');
  }

  // Use the real formatter, but never read classmates' records for a Free preview.
  function examples(){
    const sample=(name,week,help)=>text({name},{},'parent',{wkD:()=>week,wkH:()=>help});
    return [sample(T('小晴','Avery'),3,1),sample(T('小宇','Sam'),4,0)];
  }

  function openFromReview(room){
    const review=document.querySelector('#v-hall.on #chWeekReview:not([hidden])');
    if(!review?.getClientRects().length || document.hidden || document.querySelector('#modal:not(.hide)') ||
       !window.CH?.profile?.user_id || window.CH_GUEST?.enabled || window.CH.fpShared ||
       document.getElementById('chLockIc') || document.body.classList.contains('chLockRO') ||
       window.CH_EXPIRED?.() || !window.CH.canWrite?.() || !window.CHTeacherWeek?.summary?.()?.students ||
       typeof S==='undefined' || room!==S || typeof summaryModal!=='function')return false;
    // Same entry point as Print / Export → Parent summaries, including all plan checks.
    summaryModal();
    return !!document.getElementById('fpFeedback');
  }

  function open(room,api){
    const {summaryOf,modal,closeM,toast,esc,fpFree,fpAccess,fpLabel,csvOf,dlFile,printReport}=api;
    const people=room.students.slice(), free=fpFree(), drafts={parent:new Map(),full:new Map()};
    const read=st=>drafts[mode].get(st)??summaryOf(st,mode);
    const title=T('家長摘要','Parent summaries');
    const count=people.length;
    const batchLabel=T(`全班 ${count} 份摘要`,count===1?'1 student summary':`${count} student summaries`);
    let mode='parent', student=people[0];
    const pro=fn=>()=>{if(fpAccess('reports'))fn()};
    async function copy(value,one,report=toast){
      try{await navigator.clipboard.writeText(value);report(one?T('已複製這份摘要','Summary copied'):T('已複製全班摘要','Class summaries copied'))}
      catch{report(one?T('請選取摘要文字後複製。','Select the summary text to copy it.'):T('複製失敗，請匯出 CSV。','Copy failed. Export the CSV instead.'))}
    }
    const card='display:block;width:100%;box-sizing:border-box;padding:14px;border:0;border-radius:12px;font:500 16px/1.6 system-ui;white-space:pre-wrap;background:#f3f8ee;color:#173c39;overflow-wrap:anywhere;user-select:text';
    modal(`<section id="fpFeedback" data-notr translate="no">
      <style>
        #fpFeedback button{white-space:normal;max-width:100%;height:auto;overflow-wrap:anywhere}
        #fpFeedback .row{gap:10px;margin:12px 0;flex-wrap:wrap}
        #fpFeedback .dim{margin:10px 0;line-height:1.5}
        #fpFeedback details{padding:0 12px;background:#fff7db;color:#493421;border:1px solid #d9b96c;border-radius:12px;overflow-wrap:anywhere}
        #fpFeedback summary{cursor:pointer;padding:12px 0;font-weight:800;line-height:1.45}
        #fpFeedback summary small{display:block;font-size:14px;font-weight:500;margin-top:4px}
        #fpFeedback details p{margin:0 0 10px;line-height:1.5}
        #fpPrivate::backdrop{background:#13283a}
      </style>
      <h2>${title}</h2>
      <label for="fpPerson">${T('學生','Student')}</label>
      <select id="fpPerson" style="box-sizing:border-box;width:100%;font:inherit;padding:8px;margin-top:4px">
        ${people.map((s,i)=>`<option value="${i}">${esc(s.name)}</option>`).join('')}
      </select>
      <div class="row">
        <button class="nb on" id="smP">${T('家長版','For families')}</button>
        <button class="nb" id="smD">${T('詳細版','Detailed')}</button>
      </div>
      ${free?`<div id="fpSummary" aria-live="polite" style="${card}"></div>`:
        `<textarea id="fpSummary" rows="5" aria-label="${T('編輯摘要','Edit summary')}" style="${card};resize:vertical"></textarea>`}
      <p class="dim">${free?T('請先核對內容，再分享給家長。','Review the text before sharing it with a parent.'):
        T('可直接修改文字。修改會用於複製、列印及匯出，關閉後清除。','Edit the text before sharing. Copies, prints and exports include your edits until you close this window.')}</p>
      <div class="row">
        <button class="chip" id="fpCopyOne">${T('複製這一份','Copy this summary')}</button>
        ${free?'':`<button class="nb" id="fpPreview">${T('單人隱私預覽','Private preview')}</button>`}
      </div>
      ${free?`<details id="fpExamples">
          <summary>${T('看看 Pro 如何整理全班摘要','See how Pro prepares class summaries')}
            <small>${batchLabel} · ${T('一次匯出、列印或複製','Export, print or copy in one step')}</small>
          </summary>
          <p><strong>${T('虛構示例，並非本班資料','Fictional examples, unrelated to your class')}</strong></p>
          ${examples().map(s=>`<p style="${card}">${esc(s)}</p>`).join('')}
          <p>${T('每人一份，可逐份修改後再匯出。免費版仍可逐份複製。','Edit each summary before exporting the set. You can still copy one at a time for free.')}</p>
          <div class="row"><button class="nb" id="smCopy">${T('查看 Pro 方案','View Pro plans')}</button></div>
        </details>`:
        `<details id="fpBatch"><summary>${batchLabel}
            <small>${T('一次複製、匯出 CSV 或列印 · 展開會顯示學生姓名','Copy, export CSV or print together · Opens a list with student names')}</small>
          </summary>
          <p>${T('全班資料請留作教師使用，與家長分享時只提供該生的摘要。','Keep the class list private. Share only the relevant student’s summary with each family.')}</p>
          <div class="row">
            <button id="smCopy" class="nb">${T('複製全班','Copy class')}</button>
            <button id="smCsv" class="nb">${T('匯出 CSV','Export CSV')}</button>
            <button id="smPrint" class="nb">${T('列印全班','Print class')}</button>
          </div>
          <div id="fpRows" style="max-height:30vh;overflow:auto"></div>
        </details>`}
      <div class="row"><button class="nb" id="fpClose">${T('關閉','Close')}</button></div>
    </section>`,()=>{
      const $=id=>document.getElementById(id);
      const pick=$('fpPerson'), body=$('fpSummary'), batch=$('fpBatch');
      function refreshClass(){
        if(batch?.open) $('fpRows').innerHTML=people.map(s=>`<p style="${card};margin:8px 0">${esc(read(s))}</p>`).join('');
      }
      function update(next=mode){
        mode=next;
        $('smP').classList.toggle('on',mode==='parent');
        $('smD').classList.toggle('on',mode==='full');
        student=people[pick.selectedIndex];
        if(free) body.textContent=read(student);
        else body.value=read(student);
        refreshClass();
      }
      pick.onchange=()=>update();
      $('smP').onclick=()=>update('parent');
      $('smD').onclick=pro(()=>free?open(room,api):update('full'));
      $('fpClose').onclick=closeM;
      $('fpCopyOne').onclick=()=>{if(free||fpAccess('reports'))copy(read(student),true)};
      update();
      if(free){
        fpLabel($('smD'));
        $('smCopy').onclick=pro(()=>open(room,api));
        return;
      }
      body.oninput=()=>{drafts[mode].set(student,body.value);refreshClass()};
      batch.ontoggle=()=>{if(batch.open&&!fpAccess('reports'))batch.open=false;refreshClass()};
      $('smCopy').onclick=pro(()=>copy(people.map(read).join('\n'),false));
      $('smCsv').onclick=pro(()=>dlFile(room.name+T('-家長摘要','-summaries')+'.csv',
        csvOf([[T('姓名','Name'),T('摘要','Summary')],...people.map(s=>[s.name,read(s)])]),'text/csv'));
      $('smPrint').onclick=pro(()=>printReport('sum',people.map(read)));
      $('fpPreview').onclick=pro(()=>{
        const d=document.createElement('dialog');
        d.id='fpPrivate';
        d.setAttribute('translate','no');d.setAttribute('data-notr','');
        d.style.cssText='margin:auto;width:min(88vw,620px);background:#13283a;color:white;border:0;padding:16px;border-radius:16px';
        d.innerHTML=`<div style="${card};font-size:20px">${esc(read(student))}</div>
          <div class="row"><button class="chip">${T('複製這一份','Copy this summary')}</button>
          <button class="nb">${T('返回編輯','Back to editor')}</button></div><p role="status"></p>`;
        document.body.appendChild(d);
        d.querySelector('.chip').onclick=()=>{
          if(!fpAccess('reports')){d.close();return}
          const status=d.querySelector('[role=status]');
          copy(read(student),true,msg=>{status.textContent=msg});
        };
        d.querySelector('.nb').onclick=()=>d.close();
        d.onclose=()=>d.remove();
        d.showModal();
      });
    });
  }
  window.fpFeedback={text,open,openFromReview};
})();
