import './workspace-v16.css';
const meters=new WeakMap();
export function makeProgress(anchor){
 if(meters.has(anchor))return meters.get(anchor);
 const root=document.createElement('div');root.className='cs16-meter';root.hidden=true;
 root.innerHTML='<div class="cs16-ring" role="progressbar" aria-label="Processing progress" aria-valuemin="0" aria-valuemax="100"><span>—</span></div><div class="cs16-meter-body"><strong></strong><small></small><progress max="100"></progress></div>';
 anchor.after(root);const ring=root.querySelector('.cs16-ring'),num=ring.firstElementChild,title=root.querySelector('strong'),note=root.querySelector('small'),bar=root.querySelector('progress');let last=null;
 const meter={update({percent,stage='Processing',basis='',state='processing'}={}){
  root.hidden=false;root.dataset.state=state;
  const valid=typeof percent==='number'&&Number.isFinite(percent);
  if(valid)last=Math.max(0,Math.min(state==='done'?100:99,Math.round(percent)));
  else if(!['error','cancelled'].includes(state))last=null;
  if(state==='done')last=100;
  num.textContent=last===null?'…':last+'%';title.dataset.percent=num.textContent;ring.style.setProperty('--progress',`${last??0}%`);
  ring.classList.toggle('indeterminate',last===null&&!['error','cancelled'].includes(state));
  if(last===null){ring.removeAttribute('aria-valuenow');bar.removeAttribute('value');}else{ring.setAttribute('aria-valuenow',String(last));bar.value=last;}
  title.textContent=stage;note.textContent=state==='queued'?'Starts automatically when a worker is available.':state==='error'||state==='cancelled'?'Request stopped.':state==='done'?'Completed':basis||'Progress not reported by the engine yet.';
  bar.hidden=state==='error'||state==='cancelled';
 }};meters.set(anchor,meter);return meter;
}
export async function uploadRequest(url,headers,body,onProgress){return new Promise((resolve,reject)=>{const x=new XMLHttpRequest();x.open('POST',url);new Headers(headers).forEach((v,k)=>{if(k.toLowerCase()!=='content-type')x.setRequestHeader(k,v);});x.upload.onprogress=e=>{if(e.lengthComputable)onProgress(Math.min(99,Math.round(e.loaded*100/e.total)));};x.onload=()=>resolve(new Response(x.responseText,{status:x.status,headers:{'Content-Type':x.getResponseHeader('Content-Type')||'application/json'}}));x.onerror=()=>reject(new Error('Upload connection failed.'));x.onabort=()=>reject(new Error('Upload cancelled.'));x.send(body);});}
let observer;
export function mountLegacyProgress(app){
 observer?.disconnect();
 const known='progress#media-progress,progress#generator-download-progress,progress.playlist-progress-bar';
 const update=()=>{
  for(const p of app.querySelectorAll(known)){
   if(p.hidden||p.closest('[hidden]'))continue;
   const label=p.id==='media-progress'?'Download progress':p.id==='generator-download-progress'?'Source download':p.classList.contains('playlist-progress-bar')?'Batch processed (including failures)':p.id.startsWith('short-')?'Short '+p.id.split('-').at(-1):p.id.replace('stage-progress-','').replaceAll('-',' ');
   const meter=makeProgress(p);const val=p.hasAttribute('value')?p.value/p.max*100:undefined;
   const status=p.id==='media-progress'?app.querySelector('#media-status'):p.id==='generator-download-progress'?app.querySelector('#generator-download-status'):app.querySelector('.playlist-live-status');
   const failed=/^(⚠|error:|failed|cancelled)/i.test(status?.textContent||'');
   meter.update({percent:val,stage:failed?status.textContent:label,basis:'Reported progress',state:failed?'error':val===100?'done':'processing'});
   p.classList.add('cs16-native-meter');
  }
  const mf=app.querySelector('#mf-form'),status=mf?.querySelector('.mf-status'),button=mf?.querySelector('[type=submit]');
  if(status&&button){if(button.disabled){status.dataset.cs16Started='1';makeProgress(status).update({stage:'Analyzing music samples',basis:'The recognition service does not report a live percentage.'});}
   else if(status.dataset.cs16Started){delete status.dataset.cs16Started;const ok=/^(Possible matches|No match found)/i.test(status.textContent);makeProgress(status).update({percent:ok?100:undefined,stage:ok?'Analysis complete':status.textContent||'Analysis stopped',state:ok?'done':'error'});}}
 };
 // Ignore changes caused by our own meter, including the native bar we hide.
 observer=new MutationObserver(records=>{if(records.some(r=>!r.target.closest?.('.cs16-meter')&&!(r.type==='attributes'&&r.attributeName==='class')))update();});
 observer.observe(app,{subtree:true,childList:true,attributes:true,attributeFilter:['value','hidden','disabled']});update();
}
