/* Versioned built-in art only. User artwork, user anchors and classroom data stay authoritative. */
(function(){
 'use strict';
 if(window.CH_CHARACTER_RESTYLE)return;
 const ids=['egg','fairy','novice',...['fl','st','bf','ic','kn','dr'].flatMap(branch=>[1,2,3,4,5].map(stage=>branch+stage))];
 const canonical=[...ids,...ids.filter(id=>id!=='egg'&&id!=='fairy').map(id=>id+'_m')];
 const expected=[...canonical,...['egg','fairy','novice'].flatMap(form=>['f','m'].flatMap(g=>[1,2,3,4].map(n=>form+'_'+g+'_'+n)))];
 const anchorKeys=['hx','hy','wx','wy','bx','by','px','py','s'];
 let mapping={},weaponGrips={},installed=false,observer=null,revision=0,refreshUI=false;
 const originals={};
 const wearableHats=new Set(['h2','h5','h8','h10','h4m','h5m','h8m','h10m','h12m']);
 const fingerprints=new Map(),gripFallbacks=new Set();
 function fingerprint(value){if(fingerprints.has(value))return fingerprints.get(value);let hash=2166136261;for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);const result=(hash>>>0).toString(16).padStart(8,'0');fingerprints.set(value,result);return result;}
 function weaponLayer(html,anchor,id){
  const meta=weaponGrips[id],source=BASEART.artIt&&BASEART.artIt[id];if(!meta||!source||(DB.artIt&&DB.artIt[id]))return html;
  if(meta.uriLength!==source.length||meta.uriFingerprint!==fingerprint(source)){gripFallbacks.add(id);return html;}
  const template=document.createElement('template');template.innerHTML=html;const box=template.content.querySelector('.eqw'),image=box?.querySelector('img');if(!box||!image)return html;
  const grip=image.getAttribute('src')===source?meta.raw:meta.trimmed;
  const width=Math.max(.2,Math.min(1,+anchor.s||.62))*.5;
  box.style.left=((anchor.wx-grip[0]*width)*100)+'%';box.style.top=((anchor.wy-grip[1]*width/1.4)*100)+'%';
  box.style.transformOrigin=(grip[0]*100)+'% '+(grip[1]*100)+'%';box.dataset.chGrip=grip.join(',');
  return template.innerHTML;
 }
 function customAnchor(key){return !!(DB.anch&&(DB.anch[key]||(/^novice_[fm]_[1-4]$/.test(key)&&DB.anch.novice)||(/_m$/.test(key)&&!CHARANCH[key]&&DB.anch[key.slice(0,-2)])));}
 function install(){
  if(typeof BASEART==='undefined'||typeof anchOf!=='function'||typeof eqLayer!=='function'||typeof DB==='undefined'||!DB)return false;
  if(!installed){
   const priorAnchor=anchOf,priorLayer=eqLayer;
   anchOf=function(key){const base=priorAnchor.apply(this,arguments),entry=mapping[key];if(!entry||(DB.art&&DB.art[key])||customAnchor(key))return base;return {...base,...entry.anchor,__chRestyle:true,__chRestyleSlots:entry.slotScale||null,__chRestyleHat:entry.hatFit||null};};
   eqLayer=function(anchor,parts){
    if(!anchor||!anchor.__chRestyle)return priorLayer.apply(this,arguments);const slots=anchor.__chRestyleSlots||{};
    let result='';
    for(const [slot,keys] of [['cape',['cape']],['hat',['hat']],['wep',['wep']],['pet',['pet','petSrc','pet2']]]){
     const selected={};for(const key of keys)if(parts[key])selected[key]=parts[key];
     if(Object.keys(selected).length){const sized={...anchor,s:slots[slot]??anchor.s};if(slot==='hat'&&anchor.__chRestyleHat&&wearableHats.has(selected.hat)&&!(DB.artIt&&DB.artIt[selected.hat])){sized.s=anchor.__chRestyleHat.width/.62;sized.hy=anchor.__chRestyleHat.baseY;}let html=priorLayer.call(this,sized,selected);if(slot==='wep')html=weaponLayer(html,sized,selected.wep);result+=html;}
    }
    return result;
   };
   installed=true;
  }
  for(const [key,old] of Object.entries(originals))BASEART.art[key]=old;
  for(const [key,entry] of Object.entries(mapping)){if(!(key in originals))originals[key]=BASEART.art[key]||'';BASEART.art[key]=entry.src;}
  observer?.disconnect();observer=null;
  if(refreshUI&&typeof render==='function'&&typeof S!=='undefined'&&S)requestAnimationFrame(()=>render());
  return true;
 }
 function apply(data,options={}){
  if(!data||data.version!==1||!data.characters||typeof data.characters!=='object')throw new Error('Invalid character art manifest');
  // Accept the previous explicit 64-map during cache rollover; new maps require all 88 identities.
  const required=data.count===64?canonical:expected;
  const keys=Object.keys(data.characters);if(!options.preview&&(keys.length!==required.length||required.some(id=>!keys.includes(id))))throw new Error('A complete '+required.length+'-character manifest is required');
  const next={};
  for(const key of keys){
   if(!expected.includes(key))throw new Error('Unknown character key: '+key);
   const entry=data.characters[key];if(!entry||typeof entry.src!=='string')throw new Error('Missing character image: '+key);
   const source=new URL(entry.src,options.baseURL||document.baseURI);if(source.origin!==location.origin)throw new Error('Character assets must share the app origin');
   if(!options.preview&&!/^character-art-v1\/[a-z0-9_]+\.(?:png|webp)(?:\?v=[a-f0-9]+)?$/.test(entry.src))throw new Error('Unexpected versioned image path: '+key);
   const anchor=entry.anchor||{};
   for(const field of anchorKeys){if(options.preview&&anchor[field]===undefined)continue;if(/^(egg|fairy)(?:_[fm]_[1-4])?$/.test(key)&&!['px','py','s'].includes(field)&&anchor[field]===undefined)continue;const value=anchor[field];if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1)throw new Error('Invalid '+field+' for '+key);}
   const slotScale=entry.slotScale||null;if(slotScale)for(const [slot,value] of Object.entries(slotScale))if(!['hat','wep','cape','pet'].includes(slot)||typeof value!=='number'||!Number.isFinite(value)||value<.2||value>1)throw new Error('Invalid equipment scale: '+key+'/'+slot);
   const hatFit=entry.hatFit||null;if(hatFit&&[hatFit.width,hatFit.baseY].some(value=>typeof value!=='number'||!Number.isFinite(value)||value<=0||value>1))throw new Error('Invalid wearable hat fit');
   next[key]={src:source.href,anchor,slotScale,hatFit};
  }
  const nextGrips=data.weaponGrips||{};for(const [id,meta] of Object.entries(nextGrips)){if(!/^w\d+m?$/.test(id)||!meta||typeof meta.uriFingerprint!=='string'||typeof meta.uriLength!=='number')throw new Error('Invalid weapon metadata');for(const pair of [meta.raw,meta.trimmed])if(!Array.isArray(pair)||pair.length!==2||pair.some(value=>typeof value!=='number'||!Number.isFinite(value)||value<0||value>1))throw new Error('Invalid weapon grip');}
  mapping=next;weaponGrips=nextGrips;revision++;refreshUI=!options.preview;
  if(!install()&&!observer){observer=new MutationObserver(()=>install());observer.observe(document.documentElement,{childList:true,subtree:true});}
  return {installed,count:keys.length,revision};
 }
 window.CH_CHARACTER_RESTYLE={apply,status:()=>({installed,count:Object.keys(mapping).length,revision,gripFallbacks:[...gripFallbacks]})};
 if(window.CH_CHARACTER_ART_V1)apply(window.CH_CHARACTER_ART_V1);
})();
