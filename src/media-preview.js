import './media-preview.css';
// Authenticated files are fetched only when requested; never put bearer tokens in URLs.
const types={mp3:['audio','audio/mpeg'],wav:['audio','audio/wav'],m4a:['audio','audio/mp4'],aac:['audio','audio/aac'],ogg:['audio','audio/ogg'],flac:['audio','audio/flac'],mp4:['video','video/mp4'],mov:['video','video/quicktime'],webm:['video','video/webm'],mkv:['video','video/x-matroska'],png:['img','image/png'],jpg:['img','image/jpeg'],jpeg:['img','image/jpeg'],webp:['img','image/webp'],gif:['img','image/gif'],srt:['text','text/plain'],vtt:['text','text/vtt']};
const element=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const button=(text,fn)=>{const b=element('button',text,'btn outline');b.type='button';b.onclick=fn;return b;};
const live=new Set();let observer;
function track(root,dispose){live.add({root,dispose});if(!observer){observer=new MutationObserver(()=>{for(const item of live){if(!item.root.isConnected){live.delete(item);item.dispose();}}if(!live.size){observer.disconnect();observer=null;}});observer.observe(document.documentElement,{childList:true,subtree:true});}}
export function mediaKind(name){return types[String(name).split('.').pop().toLowerCase()]?.[0]||null;}
/** Insert a real, user-controlled preview. supply a Blob loader OR an already authorized URL. */
export function addMediaPreview(host,{name='result.mp4',label='',load,url,auto=false,download=true,downloadName=name,replace=false}={}){
 const type=types[String(name).split('.').pop().toLowerCase()],kind=type?.[0];
 const root=element('section',null,'cs-media-result');root.setAttribute('aria-label',label||'Media result');
 const top=element('div',null,'cs-media-top');top.append(element('strong',label||name));root.append(top);
 const stage=element('div',null,'cs-media-stage');stage.hidden=true;const note=element('p',null,'cs-media-note');note.setAttribute('role','status');note.setAttribute('aria-live','polite');root.append(stage,note);
 let blob,objectUrl='',pending,disposed=false,player;let downloadBtn;
 const getBlob=async()=>{if(blob)return blob;if(!pending){pending=Promise.resolve().then(load).then(b=>{if(disposed)throw new Error('Preview closed.');if(!(b instanceof Blob)||!b.size)throw new Error('Empty media file.');blob=b.type&&b.type!=='application/octet-stream'?b:new Blob([b],{type:type?.[1]||'application/octet-stream'});return blob;}).finally(()=>{pending=null;});}return pending;};
 const getUrl=async()=>{if(url)return url;if(!objectUrl){const b=await getBlob();if(disposed)throw new Error('Preview closed.');if(!objectUrl)objectUrl=URL.createObjectURL(b);}return objectUrl;};
 const close=()=>{if(player){if(typeof player.pause==='function')player.pause();player.removeAttribute('src');if(typeof player.load==='function')player.load();player=null;}stage.replaceChildren();stage.hidden=true;if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl='';}blob=null;};
 const show=async()=>{previewBtn.disabled=true;note.textContent='Loading preview…';try{
  if(kind==='text'){const b=await getBlob();if(disposed)return;const pre=element('pre',await b.slice(0,200000).text(),'cs-media-text');if(disposed)return;stage.replaceChildren(pre);if(b.size>200000)stage.append(element('small','Preview shortened. Download for the full file.'));}
  else{const src=await getUrl();if(disposed)return;player=element(kind);if(kind==='img'){player.alt=label||name;player.loading='lazy';}else{player.controls=true;player.preload='metadata';if(kind==='video')player.playsInline=true;player.addEventListener('play',()=>{for(const other of document.querySelectorAll('.cs-media-result audio,.cs-media-result video'))if(other!==player&&!other.paused)other.pause();});}player.addEventListener('error',()=>{note.textContent='This format may not play in your browser. You can still download the original file.';});stage.replaceChildren(player);player.src=src;}
  stage.hidden=false;note.textContent='';previewBtn.textContent='Close preview';previewBtn.onclick=()=>{close();previewBtn.textContent=kind==='audio'?'Listen':kind==='video'?'Watch':kind==='img'?'View image':'Read subtitles';previewBtn.onclick=show;note.textContent='';};
 }catch(e){if(!disposed)note.textContent=e.message||'Preview unavailable.';}finally{previewBtn.disabled=false;}};
 let previewBtn;if(kind){previewBtn=button(kind==='audio'?'Listen':kind==='video'?'Watch':kind==='img'?'View image':'Read subtitles',show);top.append(previewBtn);}else{note.textContent='Preview unavailable for this file type.';}
 if(download){downloadBtn=button('Download',async()=>{downloadBtn.disabled=true;try{const src=await getUrl();if(disposed)return;const a=element('a');a.href=src;a.download=downloadName;a.rel='noopener noreferrer';document.body.append(a);a.click();a.remove();if(stage.hidden&&objectUrl){const saved=objectUrl;objectUrl='';blob=null;setTimeout(()=>URL.revokeObjectURL(saved),60000);}}catch(e){if(!disposed)note.textContent=e.message||'Download failed.';}finally{downloadBtn.disabled=false;}});top.append(downloadBtn);}
 if(replace)host.replaceChildren(root);else host.append(root);track(root,()=>{disposed=true;close();});if(auto&&kind)show();return root;
}
