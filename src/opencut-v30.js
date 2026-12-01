const ORIGIN='https://studio.clipstudio.me';
export function clearOpenCutSession(){return fetch(ORIGIN+'/__cs/logout',{method:'POST',credentials:'include',cache:'no-store'}).catch(()=>{});}
const words={
 fr:{back:'Retour aux outils',studio:'AI Studio',title:'Video Editor',loading:'Chargement du moteur OpenCut…',fail:'Le moteur OpenCut ne répond pas. Vérifiez le serveur et le tunnel Cloudflare.',retry:'Réessayer',local:'Les projets OpenCut sont enregistrés dans ce navigateur, pas dans votre compte ClipStudio.',short:'Pour modifier votre Short, téléchargez-le puis importez-le dans le nouveau projet OpenCut.',get:'Télécharger le Short',legacy:'Les anciens projets ClipStudio ne sont pas convertis automatiquement. Créez un projet OpenCut et importez vos médias.'},
 en:{back:'Back to tools',studio:'AI Studio',title:'Video Editor',loading:'Loading the OpenCut engine…',fail:'OpenCut is not responding. Check the server and Cloudflare tunnel.',retry:'Retry',local:'OpenCut projects are stored in this browser, not in your ClipStudio account.',short:'Download your Short, then import it into a new OpenCut project.',get:'Download Short',legacy:'Previous ClipStudio projects are not converted automatically. Create an OpenCut project and import your media.'},
 ar:{back:'العودة إلى الأدوات',studio:'استوديو الذكاء الاصطناعي',title:'محرر الفيديو',loading:'جاري تحميل محرك OpenCut…',fail:'محرك OpenCut لا يستجيب. تحقق من السيرفر ونفق Cloudflare.',retry:'إعادة المحاولة',local:'تُحفظ مشاريع OpenCut في هذا المتصفح وليس في حساب ClipStudio.',short:'حمّل المقطع ثم استورده في مشروع OpenCut جديد.',get:'تحميل المقطع',legacy:'لا تُحوّل المشاريع القديمة تلقائياً. أنشئ مشروع OpenCut واستورد ملفاتك.'},
 es:{back:'Volver a herramientas',studio:'AI Studio',title:'Editor de vídeo',loading:'Cargando OpenCut…',fail:'OpenCut no responde. Comprueba el servidor y el túnel Cloudflare.',retry:'Reintentar',local:'Los proyectos OpenCut se guardan en este navegador, no en tu cuenta ClipStudio.',short:'Descarga el Short e impórtalo en un proyecto nuevo.',get:'Descargar Short',legacy:'Los proyectos antiguos no se convierten automáticamente. Crea un proyecto e importa tus archivos.'}
};
export function openCutPage({lang='en',generated=false,legacy=false}={}){
 const t=words[lang]||words.en;
 return `<section class="cs30-editor" data-oc-root><header class="cs30-top"><button type="button" data-oc-back aria-label="${t.back}">← <span>${t.back}</span></button><div class="cs30-brand"><span>✂</span> ClipStudio <i></i> <strong>${t.title}</strong></div><button type="button" data-oc-studio>${t.studio} ↗</button></header><div class="cs30-note">${t.local}${legacy?` <span>${t.legacy}</span>`:''}</div>${generated?`<div class="cs30-import">${t.short} <button type="button" data-oc-download>${t.get}</button></div>`:''}<div class="cs30-stage"><iframe title="OpenCut Video Editor" data-oc-frame src="about:blank" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-modals" referrerpolicy="strict-origin-when-cross-origin"></iframe><div data-oc-status class="cs30-status" role="status"><div class="cs30-spinner" aria-hidden="true"></div><p>${t.loading}</p><button type="button" data-oc-retry hidden>${t.retry}</button></div></div></section>`;
}
export function mountOpenCut({root,lang='en',onBack,onStudio,file,getSession,userId}){
 const t=words[lang]||words.en, frame=root.querySelector('[data-oc-frame]'), status=root.querySelector('[data-oc-status]');
 if(!frame||!status)return ()=>{};
 const retry=status.querySelector('[data-oc-retry]'), message=status.querySelector('p'), spinner=status.querySelector('.cs30-spinner');
 let timer,deadline,renew,downloadUrl,starting=false,closed=false;
 const controller=new AbortController(), opts={signal:controller.signal};
 const stop=()=>{clearInterval(timer);clearTimeout(deadline);};
 const fail=(msg)=>{stop();clearInterval(renew);status.hidden=false;spinner.hidden=true;message.textContent=msg||t.fail;retry.hidden=false;};
 const authorize=async()=>{const {data,error}=await getSession();if(error||!data.session?.access_token||data.session.user.id!==userId)throw Error(t.fail);const r=await fetch(ORIGIN+'/__cs/session',{method:'POST',credentials:'include',headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('OpenCut: '+await r.text());const result=await r.json();if(result.userId!==userId)throw Error(t.fail);};
 const ping=()=>frame.contentWindow?.postMessage({type:'clipstudio:ping'},ORIGIN);
 const begin=()=>{stop();status.hidden=false;spinner.hidden=false;message.textContent=t.loading;retry.hidden=true;timer=setInterval(ping,700);deadline=setTimeout(()=>{stop();spinner.hidden=true;message.textContent=t.fail;retry.hidden=false;},25000);ping();};
 window.addEventListener('message',event=>{if(event.source!==frame.contentWindow||event.origin!==ORIGIN||event.data?.type!=='opencut:ready')return;stop();status.hidden=true;},opts);
 frame.addEventListener('load',ping,opts);
 const start=async()=>{if(starting||closed)return;starting=true;stop();clearInterval(renew);status.hidden=false;spinner.hidden=false;retry.hidden=true;message.textContent=t.loading;try{await authorize();if(closed)return;frame.src=ORIGIN+'/projects';begin();renew=setInterval(async()=>{try{await authorize();}catch(e){if(!closed){frame.src='about:blank';fail(e.message);}}},120000);}catch(e){if(!closed)fail(e.message);}finally{starting=false;}};
 retry.addEventListener('click',start,opts);
 root.querySelector('[data-oc-back]').addEventListener('click',onBack,opts);
 root.querySelector('[data-oc-studio]').addEventListener('click',onStudio,opts);
 root.querySelector('[data-oc-download]')?.addEventListener('click',()=>{if(!file)return;if(downloadUrl)URL.revokeObjectURL(downloadUrl);downloadUrl=URL.createObjectURL(file);const a=document.createElement('a');a.href=downloadUrl;a.download=file.name||'clipstudio-short.mp4';a.click();},opts);
 start();return ()=>{closed=true;stop();clearInterval(renew);controller.abort();if(downloadUrl)URL.revokeObjectURL(downloadUrl);};
}
