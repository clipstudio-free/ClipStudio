import {openCutPage,mountOpenCut,clearOpenCutSession} from './opencut-v30.js';
import './opencut-v30.css';
import {flowPage,mountFlow} from './flow-v26.js';
import {videoLanding} from './landing-v26.js';
import './flow-v26.css';
import {mountWatermark,mountAutomaticWatermark} from './watermark-v24.js';
import {translateUI,localize} from "./locale-v21.js";
import {mountStudioV19, mountAccountV19, openPlans} from './studio-v19.js';
import {billingPage,publicPricingPage,billingSummary,cloudPage,mountBilling} from './billing-v19.js';
import {mountCloudPro} from './cloud-pro.js';
import {mountLegacyProgress, makeProgress} from './live-progress.js';
import './workspace-v16.css';
import {addMediaPreview,mediaKind} from './media-preview.js';
import { studioTool, studioPage, mountStudio } from './ai-studio.js';
import { creativeTools, creativePage, mountCreative } from './creative-tools.js';
import { mountTour } from './onboarding.js';
import { mountMusicFinder, musicFinderPage } from './music-finder.js';
import {createClient} from '@supabase/supabase-js';
import {FFmpeg} from '@ffmpeg/ffmpeg';
import {fetchFile,toBlobURL} from '@ffmpeg/util';
import {dict,languages} from './i18n.js';
import './style.css';
import './ocean.css';
import './ocean-layout.css';
import './workspace-v17.css';
import './atlas-v21.css';
import './ease-v22.css';
import './atelier-v25.css';
import './canvas-v27.css';
import {isPlaylistUrl,shortsProgress} from './logic-v25.js';
import { askSupportAgent } from './support-agent.js';
const endpoint=(import.meta.env.VITE_SUPABASE_URL||'').trim();
const apiKey=(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||'').trim();
const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(endpoint) && (apiKey.startsWith('sb_publishable_') || apiKey.startsWith('eyJ')) && !apiKey.includes('YOUR_');
const supabase=configured?createClient(endpoint,apiKey):null;
const app=document.querySelector('#app');
let cs27SupportLoaded=false;
const subtitlePrefs={style:'clean',font:'Arial Black',color:'#FFE34D',size:40,animation:'pop',position:'bottom',text:'YOUR NEXT VIRAL MOMENT'};
const state={user:null,page:'home',authMode:'login',lang:localStorage.getItem('clipstudio-lang')||'en',theme:localStorage.getItem('clipstudio-theme')||'light',projects:[],activity:[],profile:null,notice:'',error:false,working:false,selectedFile:null,editing:null,downloadUrl:null,mediaPlatform:'youtube',menuOpen:false,sidebarCollapsed:localStorage.getItem('clipstudio-sidebar-collapsed')==='1',generatedShort:null};
if(!dict[state.lang])state.lang='en';
const t=(key)=>dict[state.lang]?.[key]||dict.en[key]||key;
const mediaMessages={
 en:{nav:'Social Downloader',heading:'Download videos from YouTube, Instagram, TikTok & Facebook',subtitle:'Choose a platform and paste the link to a public video you are authorized to download.',url:'Video link',preview:'Video information',format:'Format',quality:'Video quality',download:'Prepare download',rights:'I own this video or have permission to download it.',available:'Available source resolutions',fallback:'A lower resolution will be used if the chosen quality is unavailable. Upscaling is not performed.',audio:'MP3 audio · 192 kbps',working:'Preparing your download…',ready:'Your file is ready!',save:'Download file',quota:'Daily usage',clipQuota:'Shorts',mediaQuota:'Downloads',unlimited:'Unlimited',remaining:'remaining',reset:'Resets at midnight UTC',previewLoading:'Loading video thumbnail…',previewError:'Preview unavailable. The video may be private or require a login.',enterUrl:'Paste a video link first.',confirmRights:'Confirm that you have permission to download this content.',onlineWarning:'The video server must be running and publicly reachable. Cloudflare hosts the interface only.',duration:'Duration',status:'Status',choosePlatform:'Choose a platform',unsupported:'Choose a video from YouTube, Instagram, TikTok or Facebook.',mp4Note:'MP4 is prepared for mobile playback (H.264 video + AAC audio). Very high resolutions may exceed device capabilities.'},
 fr:{nav:'Téléchargement réseaux sociaux',heading:'Télécharger depuis YouTube, Instagram, TikTok et Facebook',subtitle:'Choisissez une plateforme et collez un lien public que vous êtes autorisé à télécharger.',url:'Lien de la vidéo',preview:'Aperçu de la vidéo',format:'Format',quality:'Qualité vidéo',download:'Préparer le téléchargement',rights:'Je possède cette vidéo ou je suis autorisé à la télécharger.',available:'Résolutions disponibles',fallback:'Si la qualité demandée est indisponible, la meilleure qualité inférieure sera utilisée. Pas d’agrandissement artificiel.',audio:'Audio MP3 · 192 kb/s',working:'Préparation du téléchargement…',ready:'Votre fichier est prêt !',save:'Télécharger le fichier',quota:'Utilisation quotidienne',clipQuota:'Shorts',mediaQuota:'Téléchargements',unlimited:'Illimité',remaining:'restants',reset:'Remise à zéro à minuit UTC',previewLoading:'Chargement de la miniature…',previewError:'Miniature indisponible. Vérifiez le lien et le serveur.',enterUrl:'Collez d’abord un lien vidéo.',confirmRights:'Confirmez votre droit de télécharger cette vidéo.',onlineWarning:'Le serveur vidéo doit fonctionner et être accessible en ligne. Cloudflare héberge uniquement l’interface.',duration:'Durée',status:'Statut',choosePlatform:'Choisir une plateforme',unsupported:'Choisissez une vidéo de YouTube, Instagram, TikTok ou Facebook.',mp4Note:'MP4 compatible avec les mobiles (vidéo H.264 + audio AAC). Les résolutions extrêmes ne fonctionnent pas sur tous les appareils.'},
 ar:{nav:'تحميل الفيديوهات',heading:'تحميل فيديوهات YouTube وInstagram وTikTok وFacebook',subtitle:'اختر المنصة وألصق رابط فيديو عام تملكه أو لديك إذن بتحميله.',url:'رابط الفيديو',preview:'معاينة الفيديو',format:'الصيغة',quality:'جودة الفيديو',download:'تحضير التحميل',rights:'أنا أملك هذا الفيديو أو لدي إذن بتحميله.',available:'الجودات الموجودة في المصدر',fallback:'إذا لم تتوفر الجودة المختارة فسيتم استعمال أفضل جودة أقل منها، بدون تكبير اصطناعي.',audio:'صوت MP3 · 192 كيلوبت/ث',working:'جاري تحضير الملف…',ready:'الملف جاهز!',save:'تحميل الملف',quota:'الاستخدام اليومي',clipQuota:'الشورتات',mediaQuota:'التحميلات',unlimited:'غير محدود',remaining:'متبقية',reset:'يتجدد الرصيد عند منتصف الليل UTC',previewLoading:'جاري جلب الصورة المصغرة…',previewError:'تعذر جلب الصورة. تحقق من الرابط والسيرفر.',enterUrl:'ألصق رابط الفيديو أولاً.',confirmRights:'أكد أنك تملك حق تحميل الفيديو.',onlineWarning:'يجب أن يكون سيرفر الفيديو شغالاً ومتاحاً عبر الإنترنت. Cloudflare يستضيف الواجهة فقط.',duration:'المدة',status:'الحالة',choosePlatform:'اختر المنصة',unsupported:'أدخل رابط فيديو من YouTube أو Instagram أو TikTok أو Facebook.',mp4Note:'ملف MP4 يحتوي على صورة H.264 وصوت AAC لتوافق أفضل مع الهواتف. الدقة العالية جداً قد لا تدعمها بعض الأجهزة.'},
 es:{nav:'Descargas de redes sociales',heading:'Descargar de YouTube, Instagram, TikTok y Facebook',subtitle:'Elige una plataforma y pega un enlace público que tengas permiso para descargar.',url:'Enlace del video',preview:'Vista previa',format:'Formato',quality:'Calidad de video',download:'Preparar descarga',rights:'Soy propietario o tengo permiso para descargar este video.',available:'Resoluciones disponibles',fallback:'Se usará la mejor resolución inferior si no está disponible. No se amplía artificialmente.',audio:'Audio MP3 · 192 kbps',working:'Preparando descarga…',ready:'¡Archivo listo!',save:'Descargar archivo',quota:'Uso diario',clipQuota:'Shorts',mediaQuota:'Descargas',unlimited:'Ilimitado',remaining:'restantes',reset:'Se reinicia a medianoche UTC',previewLoading:'Cargando miniatura…',previewError:'No se pudo cargar la miniatura. Revisa el enlace y el servidor.',enterUrl:'Primero pega un enlace de video.',confirmRights:'Confirma que tienes permiso para descargarlo.',onlineWarning:'El servidor de video debe estar en ejecución y accesible. Cloudflare aloja solamente la interfaz.',duration:'Duración',status:'Estado',choosePlatform:'Elegir plataforma',unsupported:'Elige un vídeo de YouTube, Instagram, TikTok o Facebook.',mp4Note:'MP4 preparado para móviles (H.264 + AAC). Los dispositivos pueden no soportar resoluciones extremas.',}
};
const mt=key=>mediaMessages[state.lang]?.[key]||mediaMessages.en[key]||key;
const generatorMessages={
 ar:{source:'معاينة الفيديو المصدر',loading:'جاري جلب معلومات الفيديو...',unavailable:'تعذر جلب المعلومات الإضافية. الصورة المصغرة ظاهرة إذا كانت متاحة.',local:'الملف المحلي المختار سيُستعمل بدل الرابط.',download:'تحميل الفيديو المصدر',transcription:'تحليل الكلام والتفريغ الصوتي',selection:'اختيار أفضل 4 مقاطع',render:'إنشاء المقاطع الأربعة',clips:'تقدم كل Short',initial:'جاهز للبدء',ready:'اكتمل',noTotal:'عند عدم معرفة حجم الفيديو، قد تبقى نسبة التحميل 0% حتى اكتماله.',
 },
 fr:{source:'Aperçu de la vidéo source',loading:'Chargement des informations vidéo…',unavailable:'Informations supplémentaires indisponibles. La miniature reste visible si accessible.',local:'Le fichier local sélectionné sera utilisé à la place du lien.',download:'Téléchargement de la vidéo source',transcription:'Transcription et analyse de la parole',selection:'Sélection des 4 meilleurs extraits',render:'Création des 4 Shorts',clips:'Progression par Short',initial:'Prêt à démarrer',ready:'Terminé',noTotal:'Si la taille est inconnue, le téléchargement peut afficher 0 % jusqu’à la fin.'},
 en:{source:'Source video preview',loading:'Loading video details…',unavailable:'Additional details unavailable. Thumbnail shown when accessible.',local:'The selected local file will be used instead of the link.',download:'Downloading source video',transcription:'Speech transcription and analysis',selection:'Selecting four clips',render:'Rendering four Shorts',clips:'Individual Short progress',initial:'Ready to start',ready:'Completed',noTotal:'If the file size is unknown, download progress may stay at 0% until complete.'},
 es:{source:'Vista previa del video',loading:'Cargando información…',unavailable:'No se pudieron cargar más detalles. Se muestra la miniatura si está disponible.',local:'Se usará el archivo local en lugar del enlace.',download:'Descargando video fuente',transcription:'Transcripción y análisis de voz',selection:'Selección de cuatro fragmentos',render:'Creación de cuatro Shorts',clips:'Progreso de cada Short',initial:'Listo para empezar',ready:'Completado',noTotal:'Si se desconoce el tamaño, la descarga puede mostrar 0% hasta completarse.'}
};
const gt=key=>generatorMessages[state.lang]?.[key]||generatorMessages.en[key]||key;
const GENERATOR_STAGES=['download','transcription','selection','render'];

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=d=>new Date(d).toLocaleString(state.lang==='ar'?'ar-MA':state.lang,{dateStyle:'medium',timeStyle:'short'});
const safeError=e=>{const m=String(e?.message||e||t('error'));if(/Invalid API key/i.test(m))return 'Invalid API key: check that your .env.local Publishable Key and Project URL belong to the same Supabase project, then restart Vite.';return m;};
function flash(message,error=false){state.notice=message;state.error=error;render();}
// Browser URLs for every ClipStudio view (without changing the existing page renderer).
const PAGE_PATHS={welcome:'/',home:'/home',dashboard:'/dashboard',editor:'/editor',newclip:'/ai-shorts',downloads:'/downloads',music:'/music-finder',library:'/projects',history:'/history',analytics:'/analytics',playlist:'/youtube-playlist',toolbox:'/tools',settings:'/settings',privacy:'/privacy-policy',terms:'/terms-of-service',contact:'/contact',how:'/how-it-works',blog:'/blog',pricing:'/pricing',cloud:'/cloud-ai',favorites:'/favorites',create:'/create',studio:'/ai-studio',...Object.fromEntries(creativeTools.map(x=>[x[0],'/create/'+x[0]]))};
const AUTH_PATHS={login:'/login',signup:'/signup',reset:'/forgot-password',update:'/update-password'};
const PRIVATE_PAGES=new Set(['dashboard','editor','newclip','downloads','music','library','history','analytics','playlist','toolbox','settings','blog','cloud','favorites','create','studio',...creativeTools.map(x=>x[0])]);
function pathForPage(page){return page==='auth'?(AUTH_PATHS[state.authMode]||AUTH_PATHS.login):(PAGE_PATHS[page]||'/');}
function routeFromPath(path){const clean=path.replace(/\/+$/,'')||'/';for(const [mode,url] of Object.entries(AUTH_PATHS))if(url===clean)return {page:'auth',authMode:mode};for(const [page,url] of Object.entries(PAGE_PATHS))if(url===clean)return {page:page==='playlist'?'downloads':page};return {page:'welcome'};}
// Keep the last in-app page so legal pages have a reliable Back button.
let legalReturnRoute=null;
function returnFromLegalPage(){
 const saved=legalReturnRoute;
 legalReturnRoute=null;
 let target=saved?.page|| (state.user?'home':'welcome');
 if(['privacy','terms','contact','how'].includes(target))target=state.user?'dashboard':'home';
 if(PRIVATE_PAGES.has(target)&&!state.user)target='welcome';
 if(target==='auth')state.authMode=saved?.authMode||'login';
 navigate(target);
}
function navigate(page,{replace=false}={}){if(page==='playlist'||page==='youtube')page='downloads';if(['privacy','terms','contact','how'].includes(page)&&!['privacy','terms','contact','how'].includes(state.page))legalReturnRoute={page:state.page,authMode:state.authMode};const url=pathForPage(page);if(location.pathname!==url){window.history[replace?'replaceState':'pushState']({},'',url);}state.menuOpen=false;state.page=page;state.notice='';render();window.scrollTo(0,0);}
function setPage(page){navigate(page);}
function applyBrowserRoute(){const route=routeFromPath(location.pathname);if(route.authMode)state.authMode=route.authMode;state.page=PRIVATE_PAGES.has(route.page)&&!state.user?'auth':route.page;if(state.page==='auth'&&!route.authMode)state.authMode='login';state.menuOpen=false;render();window.scrollTo(0,0);}
window.addEventListener('popstate',applyBrowserRoute);
const initialRoute=routeFromPath(location.pathname);
if(initialRoute.authMode)state.authMode=initialRoute.authMode;
state.page=PRIVATE_PAGES.has(initialRoute.page)?'auth':initialRoute.page;if(PRIVATE_PAGES.has(initialRoute.page))sessionStorage.setItem('clipstudio-next-tool',initialRoute.page);

function applyTheme(){const prefersDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;const resolved=(state.theme==='system')?(prefersDark?'dark':'light'):state.theme;document.documentElement.dataset.theme=resolved;document.documentElement.dataset.themePreference=state.theme;document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';}
function logo(){return `<span class="logo"><img class="logo-icon" src="/favicon.png" alt="" loading="eager"/><span class="logo-word">Clip<span>Studio</span></span></span>`;}
function languageSelect(){return `<select id="quick-lang" aria-label="Language">${Object.entries(languages).map(([k,v])=>`<option value="${k}" ${state.lang===k?'selected':''}>${v}</option>`).join('')}</select>`;}
function header(){return `<header class="cs27-top"><button class="brand" data-page="welcome">${logo()}</button><nav aria-label="Main navigation"><button data-scroll="features">Tools</button><button data-page="pricing">Pricing</button><button data-page="contact">Support</button></nav><div class="cs27-account">${languageSelect()}${state.user?`<button class="btn primary" data-page="studio">AI Studio ↗</button>${v8Account()}`:`<button class="cs27-login" data-auth="login">Log in</button><button class="btn primary" data-auth="signup">Start free ↗</button>`}</div></header>`;}
function easeTool(id,pub=false){const [page,icon,name,desc]=v10Tools.find(x=>x[0]===id);return `<button type="button" class="ease-tile" ${pub?`data-start-tool="${page}"`:page==='youtube'?'data-youtube':`data-page="${page}"`}><span class="ease-tool-icon">${studioSvg(icon)}</span><strong>${esc(name)}</strong><small>${esc(desc)}</small><span class="ease-arrow" aria-hidden="true">↗</span></button>`;}
function easeQuick(pub=false){return `<section class="ease-quick"><div class="ease-section-head"><div><h2>Start with a tool</h2><p>Choose what you want to do.</p></div><button class="btn outline" ${pub?'data-scroll="features"':'data-page="create"'}>All tools ↗</button></div><div class="ease-tiles">${['studio','newclip','editor','music','downloads','captions'].map(x=>easeTool(x,pub)).join('')}</div></section>`;}
function cs25Demo(id){return `<video controls playsinline preload="none" poster="/media-v25/${id}.png" aria-label="Illustrative tutorial"><source src="/media-v25/${id}.mp4" type="video/mp4"></video>`;}
function cs25Demos(pub=false){return `<section class="cs25-demos"><div class="ease-section-head"><div><h2>See how it works</h2><p>Short illustrated tutorials. Examples, not live processing.</p></div></div><div class="cs25-demo-grid">${v10Tools.map(([id,icon,name,desc])=>`<article class="cs25-demo">${cs25Demo(id)}<div><strong>${esc(name)}</strong><small>${esc(desc)}</small><button class="btn outline" ${pub?`data-start-tool="${id}"`:`data-page="${id}"`}>Open tool ↗</button></div></article>`).join('')}</div></section>`;}
function cs25Intro(){return `<section class="cs25-intro"><img src="/media-v25/studio.png" alt="Illustration of the ClipStudio creative workflow"><div><span class="ease-kicker">BUILT FOR CREATORS</span><h2>One studio. More possibilities.</h2><p>ClipStudio.me brings video editing, AI creation, subtitles, audio and downloads into one creative workspace. Start with a video, image or idea and choose the tool that fits your project.</p><button class="btn outline" data-page="how">How it works ↗</button></div></section>`;}
function landing(){return header()+videoLanding({tools:v10Tools,lang:state.lang,localize});}

function auth(){const mode=state.authMode;const reset=mode==='reset';const update=mode==='update';const title=mode==='login'?t('login'):mode==='signup'?t('signup'):reset?t('reset'):t('update');return `${header()}<main class="auth-layout"><section class="auth-aside"><span class="pill">CLIPSTUDIO FREE</span><h1>${t('authTitle')}</h1><p>${t('sub')}</p><div class="cs20-auth-art"><div class="atlas-auth-visual"><span>✦</span><strong>Ideas have no borders.</strong></div></div></section><section class="auth-card"><button class="back-link" data-page="welcome">← ${t('back')}</button><h2>${title}</h2>${!configured?`<div class="alert error">${t('notConfigured')}</div>`:''}<form id="auth-form">${mode==='signup'?`<label>${t('name')}<input name="name" maxlength="80" autocomplete="name" /></label>`:''}${!update?`<label>${t('email')}<input name="email" type="email" autocomplete="email" required /></label>`:''}${!reset?`<label>${t('password')}<input name="password" type="password" minlength="8" autocomplete="${mode==='login'?'current-password':'new-password'}" required /></label>`:''}<button class="btn primary full" type="submit" ${!configured?'disabled':''}>${reset?t('send'):update?t('update'):title} →</button></form>${['login','signup'].includes(mode)?`<div class="divider-text">${t('or')}</div><button id="google" class="btn google full" ${!configured?'disabled':''}><svg class="google-brand-icon" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M43.6 20.5H24v8h11.2c-1.1 5.1-5.5 8-11.2 8a12.5 12.5 0 1 1 0-25c3 0 5.7 1.1 7.8 3l5.9-5.9A20.5 20.5 0 1 0 24 44.5c11.8 0 20-8.3 20-20 0-1.4-.1-2.7-.4-4z"/><path fill="#34A853" d="M8 36.8l6.5-5A12.5 12.5 0 0 0 24 36.5c3.2 0 5.8-.9 7.8-2.5l6.3 4.9A20.5 20.5 0 0 1 8 36.8z"/><path fill="#FBBC05" d="M5.6 14.7l6.7 4.9a12.5 12.5 0 0 0 0 8.8l-6.7 5a20.5 20.5 0 0 1 0-18.7z"/><path fill="#EA4335" d="M5.6 14.7A20.5 20.5 0 0 1 37.7 8.6l-5.9 5.9a12.5 12.5 0 0 0-19.5 5.1z"/></svg>${t('google')}</button>`:''}<div class="auth-links">${mode==='login'?`<button data-auth="reset">${t('forgot')}</button><button data-auth="signup">${t('noaccount')}</button>`:`<button data-auth="login">${t('haveaccount')}</button>`}</div></section></main>`;}
const studioMenu=[
 ['home','dashboard','Home'],['dashboard','dashboard','Dashboard'],['newclip','sparkles','AI Shorts Generator'],['editor','film','Video Editor'],['downloads','download','Social Downloader'],['music','music','Music Finder AI'],
 ['library','folder','My Video Library'],['analytics','chart','Analytics Dashboard'],['history','clock','History'],
 ['toolbox','wand','AI & More Tools'],['settings','settings','Settings']
];
// All icons are inline SVG: no third-party icon/CDN dependency.
const studioIconPaths={
 music:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6 10v2m4-6v8m4-5v3"/>',
 dashboard:'<rect x="3" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="15" width="7" height="6" rx="1.5"/>',
 sparkles:'<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 17 .8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8L19 17ZM4 2l.6 1.4L6 4l-1.4.6L4 6l-.6-1.4L2 4l1.4-.6L4 2Z"/>',
 film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4"/><path d="m10 9 4 3-4 3Z"/>',
 download:'<path d="M12 3v12m-4-4 4 4 4-4"/><path d="M5 17v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M3 10h18"/>',
 chart:'<path d="M4 20V11m6 9V7m6 13v-5m5 5H3"/><path d="m4 6 5-3 5 4 6-4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
 wand:'<path d="m5 19 11-11 3 3L8 22l-3-3Z"/><path d="m15 3 .4 1.6L17 5l-1.6.4L15 7l-.4-1.6L13 5l1.6-.4L15 3Zm5 10 .3 1.7L22 15l-1.7.3L20 17l-.3-1.7L18 15l1.7-.3L20 13ZM5 4l.4 1.6L7 6l-1.6.4L5 8l-.4-1.6L3 6l1.6-.4L5 4Z"/>',
 settings:'<path d="M9.6 2.7 9 4.4a8 8 0 0 0-1.8 1l-1.8-.4-2 3.5 1.3 1.3a8 8 0 0 0 0 2.2L3.4 13.4l2 3.5 1.8-.4a8 8 0 0 0 1.8 1l.6 1.8h4l.6-1.8a8 8 0 0 0 1.8-1l1.8.4 2-3.5-1.3-1.4a8 8 0 0 0 0-2.2l1.3-1.3-2-3.5-1.8.4a8 8 0 0 0-1.8-1l-.6-1.7h-4Z"/><circle cx="11.6" cy="11" r="2.8"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 collapse:'<path d="M5 5h14v14H5zM10 5v14m3.5-10 3 3-3 3"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 crown:'<path d="m3 7 4 4 5-6 5 6 4-4-2 12H5L3 7Z"/>',
 logout:'<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3"/><path d="M11 12h10m-4-4 4 4-4 4"/>'
};
function studioSvg(key){return `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${studioIconPaths[key]||studioIconPaths.dashboard}</svg>`;}
const sidebarDescriptions={home:'Start here and explore ClipStudio',dashboard:'Your creative overview',newclip:'Turn videos into shorts',editor:'Trim, polish & export',downloads:'Import video content',music:'Identify songs from videos',library:'Organize your projects',analytics:'Watch your progress',history:'Your recent actions',toolbox:'More creator features',settings:'Personalize your studio'};
const sidebarGroups=[
 {name:'WORKSPACE',items:['home','dashboard']},
 {name:'CREATE STUDIO',items:['newclip','editor','downloads','music']},
 {name:'YOUR CONTENT',items:['library','analytics','history']},
 {name:'PREFERENCES',items:['toolbox','settings']}
];
const oceanNav=[['home','dashboard','Home'],['dashboard','dashboard','Workspace'],['toolbox','wand','Tools'],['pricing','sparkles','Pricing'],['contact','settings','Support']];
const oceanTabs=[['newclip','sparkles','AI Shorts Generator'],['editor','film','Video Editor'],['downloads','download','Social Downloader'],['music','music','Music Finder AI'],['toolbox','wand','More Tools']];
function oceanButton([page,icon,name],cls=''){return `<button type="button" class="${cls} v10-nav-${page}${state.page===page?'active':''}" data-page="${page}" ${state.page===page?'aria-current="page"':''}>${studioSvg(icon)}<span>${name}</span></button>`;}
function toolLink(x){return x[0]==='youtube'?`<button type="button" data-youtube class="v10-nav-youtube">${studioSvg(x[1])}<span>${x[2]}</span></button>`:oceanButton(x);}
function oceanToolLinks(){return toolGroups.map(([title,ids])=>`<details class="cs15-side-group" ${ids.includes(state.page)?'open':''}><summary>${title}</summary>${ids.map(id=>toolLink(v10Tools.find(x=>x[0]===id))).join('')}</details>`).join('');}
function oceanTop(){return `<nav class="ocean-topnav" aria-label="Main navigation">${oceanNav.map(x=>x[0]==='toolbox'?`<details class="v8-menu v8-tools"><summary>Tools ▾</summary><div class="v8-popup">${oceanToolLinks()}</div></details>`:oceanButton(x)).join('')}</nav>`;}
function sidebar(){return `<aside class="atlas-drawer cs17-rail" id="cs17-rail" aria-label="All destinations"><div class="atlas-drawer-head"><strong>Explore ClipStudio</strong><button type="button" data-cs17-menu aria-label="Close navigation">×</button></div><button class="btn primary" data-page="studio">+ New creation</button><nav>${[['home','dashboard','Home'],['dashboard','dashboard','Workspace'],['create','wand','All tools'],['library','folder','My Projects'],['favorites','sparkles','Favorites'],['history','clock','History'],['toolbox','wand','Processing jobs'],['analytics','chart','Analytics'],['pricing','crown','Plans & Billing'],['settings','settings','Settings'],['contact','settings','Help & Support']].map(x=>oceanButton(x)).join('')}</nav></aside>`;}
function v8Account(){const u=state.user?.user_metadata||{};let avatar='';try{const url=new URL(u.avatar_url||u.picture||'');if(url.protocol==='https:')avatar=`<img src="${esc(url.href)}" alt="Profile">`;}catch{}return `<details class="v8-menu v8-account"><summary aria
