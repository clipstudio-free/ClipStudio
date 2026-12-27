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


import {dict,languages} from './i18n.js';
import './style.css';
import './ocean.css';
import './ocean-layout.css';
import './workspace-v17.css';
import './atlas-v21.css';
import './ease-v22.css';
import './atelier-v25.css';
import './canvas-v27.css';
import './clip-runner.css';
import './chatgpt-assistant.css';
import {isPlaylistUrl,shortsProgress} from './logic-v25.js';
import { mountClipRunner } from './clip-runner.js';
import { mountChatGPTAssistant, CLIPSTUDIO_ASSISTANT_ADAPTER } from './chatgpt-assistant.js';
import { askSupportAgent } from './support-agent.js';
import { createSecurityCenterView } from './security-center.js';
 import { mountReviewsPage, mountReviewsSummary } from './reviews.js';
 import './reviews.css';
import './design-system.css';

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
 ar:{source:'معاينة الفيديو المصدر',loading:'جاري جلب معلومات الفيديو...',unavailable:'تعذر جلب المعلومات الإضافية. الصورة المصغرة ظاهرة إذا كانت متاحة.',local:'الملف المحلي المختار سيُستعمل بدل الرابط.',download:'تحميل الفيديو المصدر',transcription:'تحليل الكلام والتفريغ الصوتي',selection:'اختيار أفضل 8 مقاطع',render:'إنشاء المقاطع الثمانية',clips:'تقدم كل Short',initial:'جاهز للبدء',ready:'اكتمل',noTotal:'عند عدم معرفة حجم الفيديو، قد تبقى نسبة التحميل 0% حتى اكتماله.',
 },
 fr:{source:'Aperçu de la vidéo source',loading:'Chargement des informations vidéo…',unavailable:'Informations supplémentaires indisponibles. La miniature reste visible si accessible.',local:'Le fichier local sélectionné sera utilisé à la place du lien.',download:'Téléchargement de la vidéo source',transcription:'Transcription et analyse de la parole',selection:'Sélection des 8 meilleurs extraits',render:'Création des 8 Shorts',clips:'Progression par Short',initial:'Prêt à démarrer',ready:'Terminé',noTotal:'Si la taille est inconnue, le téléchargement peut afficher 0 % jusqu’à la fin.'},
 en:{source:'Source video preview',loading:'Loading video details…',unavailable:'Additional details unavailable. Thumbnail shown when accessible.',local:'The selected local file will be used instead of the link.',download:'Downloading source video',transcription:'Speech transcription and analysis',selection:'Selecting eight clips',render:'Rendering eight Shorts',clips:'Individual Short progress',initial:'Ready to start',ready:'Completed',noTotal:'If the file size is unknown, download progress may stay at 0% until complete.'},
 es:{source:'Vista previa del video',loading:'Cargando información…',unavailable:'No se pudieron cargar más detalles. Se muestra la miniatura si está disponible.',local:'Se usará el archivo local en lugar del enlace.',download:'Descargando video fuente',transcription:'Transcripción y análisis de voz',selection:'Selección de ocho fragmentos',render:'Creación de ocho Shorts',clips:'Progreso de cada Short',initial:'Listo para empezar',ready:'Completado',noTotal:'Si se desconoce el tamaño, la descarga puede mostrar 0% hasta completarse.'}
};
const gt=key=>generatorMessages[state.lang]?.[key]||generatorMessages.en[key]||key;
const GENERATOR_STAGES=['download','transcription','selection','render'];

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=d=>new Date(d).toLocaleString(state.lang==='ar'?'ar-MA':state.lang,{dateStyle:'medium',timeStyle:'short'});
const safeError=e=>{const m=String(e?.message||e||t('error'));if(/Invalid API key/i.test(m))return 'Invalid API key: check that your .env.local Publishable Key and Project URL belong to the same Supabase project, then restart Vite.';return m;};
function flash(message,error=false){state.notice=message;state.error=error;render();}
// Browser URLs for every ClipStudio view (without changing the existing page renderer).
const PAGE_PATHS={welcome:'/',home:'/home',dashboard:'/dashboard',editor:'/editor',newclip:'/ai-shorts',downloads:'/downloads',music:'/music-finder',library:'/projects',history:'/history',analytics:'/analytics',playlist:'/youtube-playlist',toolbox:'/tools',settings:'/settings',security:'/security-center',reviews:'/reviews',privacy:'/privacy-policy',terms:'/terms-of-service',contact:'/contact',how:'/how-it-works',blog:'/blog',pricing:'/pricing',cloud:'/cloud-ai',favorites:'/favorites',create:'/create',studio:'/ai-studio',runner:'/clip-runner',assistant:'/assistant',...Object.fromEntries(creativeTools.map(x=>[x[0],'/create/'+x[0]]))};
const AUTH_PATHS={login:'/login',signup:'/signup',reset:'/forgot-password',update:'/update-password'};
const PRIVATE_PAGES=new Set(['dashboard','editor','newclip','downloads','music','library','history','analytics','playlist','toolbox','settings','security','cloud','favorites','create','studio',...creativeTools.map(x=>x[0])]);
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
const systemThemeQuery=window.matchMedia?.('(prefers-color-scheme: dark)');
if(systemThemeQuery){const refreshSystemTheme=()=>{if(state.theme==='system')applyTheme();};if(systemThemeQuery.addEventListener)systemThemeQuery.addEventListener('change',refreshSystemTheme);else systemThemeQuery.addListener?.(refreshSystemTheme);}
function logo(){return `<span class="logo"><img class="logo-icon" src="/favicon.png" alt="" loading="eager"/><span class="logo-word">Clip<span>Studio</span></span></span>`;}
function languageSelect(){return `<select id="quick-lang" aria-label="Language">${Object.entries(languages).map(([k,v])=>`<option value="${k}" ${state.lang===k?'selected':''}>${v}</option>`).join('')}</select>`;}
function headerToolsMenu(){return `<details class="v8-menu v8-tools"><summary>Tools ▾</summary><div class="v8-popup">${oceanToolLinks()}<button type="button" data-page="runner" class="v10-nav-runner">${studioSvg('sparkles')}<span>Clip Runner</span></button><button type="button" data-page="assistant" class="v10-nav-assistant">${studioSvg('wand')}<span>Assistant</span></button></div></details>`;}
function header(){return `<header class="cs27-top"><button class="brand" data-page="${state.user?'home':'welcome'}">${logo()}</button><nav aria-label="Main navigation"><button data-page="${state.user?'home':'welcome'}" ${['home','welcome'].includes(state.page)?'aria-current="page"':''}>Home</button><button data-page="dashboard" ${state.page==='dashboard'?'aria-current="page"':''}>Workspace</button>${headerToolsMenu()}<button data-page="blog" ${state.page==='blog'?'aria-current="page"':''}>Blog</button><button data-page="contact" ${state.page==='contact'?'aria-current="page"':''}>Support</button></nav><div class="cs27-account">${languageSelect()}${state.user?`<button class="btn primary" data-page="studio">AI Studio ↗</button>${v8Account()}`:`<button class="cs27-login" data-auth="login">Log in</button><button class="btn primary" data-auth="signup">Start free ↗</button>`}</div></header>`;}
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
 ['toolbox','wand','AI & More Tools'],['runner','sparkles','Clip Runner'],['assistant','wand','Assistant'],['settings','settings','Settings']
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
const sidebarDescriptions={home:'Start here and explore ClipStudio',dashboard:'Your creative overview',newclip:'Turn videos into shorts',editor:'Trim, polish & export',downloads:'Import video content',music:'Identify songs from videos',library:'Organize your projects',analytics:'Watch your progress',history:'Your recent actions',toolbox:'More creator features',runner:'Play Clip Runner offline',assistant:'ClipStudio Assistant',settings:'Personalize your studio'};
const sidebarGroups=[
 {name:'WORKSPACE',items:['home','dashboard']},
 {name:'CREATE STUDIO',items:['newclip','editor','downloads','music']},
 {name:'YOUR CONTENT',items:['library','analytics','history']},
 {name:'EXPLORE',items:['runner','assistant']},
 {name:'PREFERENCES',items:['toolbox','settings']}
];
const oceanNav=[['home','dashboard','Home'],['dashboard','dashboard','Workspace'],['toolbox','wand','Tools'],['blog','sparkles','Blog'],['contact','settings','Support']];
const oceanTabs=[['newclip','sparkles','AI Shorts Generator'],['editor','film','Video Editor'],['downloads','download','Social Downloader'],['music','music','Music Finder AI'],['toolbox','wand','More Tools']];
function oceanButton([page,icon,name],cls=''){return `<button type="button" class="${cls} v10-nav-${page} ${state.page===page?'active':''}" data-page="${page}" ${state.page===page?'aria-current="page"':''}>${studioSvg(icon)}<span>${name}</span></button>`;}
function toolLink(x){return x[0]==='youtube'?`<button type="button" data-youtube class="v10-nav-youtube">${studioSvg(x[1])}<span>${x[2]}</span></button>`:oceanButton(x);}
function oceanToolLinks(){return toolGroups.map(([title,ids])=>`<details class="cs15-side-group" ${ids.includes(state.page)?'open':''}><summary>${title}</summary>${ids.map(id=>toolLink(v10Tools.find(x=>x[0]===id))).join('')}</details>`).join('');}
function oceanTop(){return `<nav class="ocean-topnav" aria-label="Main navigation">${oceanNav.map(x=>x[0]==='toolbox'?`<details class="v8-menu v8-tools"><summary>Tools ▾</summary><div class="v8-popup">${oceanToolLinks()}<button type="button" data-page="runner">${studioSvg('sparkles')}<span>Clip Runner</span></button><button type="button" data-page="assistant">${studioSvg('wand')}<span>Assistant</span></button></div></details>`:oceanButton(x)).join('')}</nav>`;}
function sidebar(){return `<aside class="atlas-drawer cs17-rail" id="cs17-rail" aria-label="All destinations"><div class="atlas-drawer-head"><strong>Explore ClipStudio</strong><button type="button" data-cs17-menu aria-label="Close navigation">×</button></div><button class="btn primary" data-page="studio">+ New creation</button><nav>${[['home','dashboard','Home'],['dashboard','dashboard','Workspace'],['create','wand','All tools'],['library','folder','My Projects'],['favorites','sparkles','Favorites'],['history','clock','History'],['toolbox','wand','Processing jobs'],['analytics','chart','Analytics'],['runner','sparkles','Clip Runner'],['assistant','wand','Assistant'],['pricing','crown','Plans & Billing'],['settings','settings','Settings'],['contact','settings','Help & Support']].map(x=>oceanButton(x)).join('')}</nav></aside>`;}
function v8Account(){const u=state.user?.user_metadata||{};let avatar='';try{const url=new URL(u.avatar_url||u.picture||'');if(url.protocol==='https:')avatar=`<img src="${esc(url.href)}" alt="Profile">`;}catch{}return `<details class="v8-menu v8-account"><summary aria-label="Account menu" title="Account & Settings">${avatar||esc((state.profile?.display_name||state.user?.email||'U')[0].toUpperCase())}</summary><div class="v8-popup"><strong>${esc(state.profile?.display_name||u.full_name||'My account')}</strong><small>${esc(state.user?.email||'')}</small>${oceanButton(['settings','settings','My Profile & Settings'])}${oceanButton(['pricing','sparkles','Plans & Billing'])}${oceanButton(['library','folder','My Projects'])}${oceanButton(['contact','settings','Help & Support'])}<button id="logout-top">Log out</button></div></details>`;}
function workspace(content){const studio=state.page==='studio';return `<div class="cs27-shell" data-view="${esc(state.page)}"><header class="cs27-top"><button class="brand" data-page="${state.user?'home':'welcome'}">${logo()}</button><nav aria-label="Main navigation"><button data-page="${state.user?'home':'welcome'}" ${['home','welcome'].includes(state.page)?'aria-current="page"':''}>Home</button><button data-page="dashboard" ${state.page==='dashboard'?'aria-current="page"':''}>Workspace</button>${headerToolsMenu()}<button data-page="blog" ${state.page==='blog'?'aria-current="page"':''}>Blog</button><button data-page="contact" ${state.page==='contact'?'aria-current="page"':''}>Support</button></nav><div class="cs27-account">${languageSelect()}${state.user?v8Account():`<button class="btn primary" data-auth="login">Log in</button>`}</div></header><main class="atlas-main cs27-main">${content}</main>${studio?'':`<footer class="cs27-app-footer"><button data-page="runner">Clip Runner</button><button data-page="assistant">Assistant</button><button data-page="contact">Support</button><button data-page="pricing">Plans & Billing</button><button data-page="privacy">Privacy Policy</button></footer>`}</div>`;}
function oceanExtras(page){const content={brands:`<h1>Brand assets</h1><p>ClipStudio official identity.</p><img width="120" src="/favicon.png" alt="ClipStudio logo"><p><a class="btn outline" href="/logo.svg" download>Download SVG logo</a> <a class="btn outline" href="/favicon.png" download>Download PNG</a></p>`,pricing:`<h1>Free creator plan</h1><p>ClipStudio tools are free to use, subject to processing and service limits.</p>`,blog:`<h1>Creator Blog</h1><article><h2>Make the first seconds count</h2><p>Start with the most interesting moment and keep captions readable.</p></article><article><h2>Prepare vertical videos</h2><p>Keep important subjects within the 9:16 frame.</p></article>`,favorites:`<h1>Favorite projects</h1><div class="project-grid">${state.projects.filter(p=>oceanFavorites().includes(p.id)).map(projectCard).join('')||'<p>No favorites yet. Star a project to save it here.</p>'}</div>`};return workspace(`<section class="panel ocean-extra">${content[page]}</section>`);}
function oceanFavorites(){try{return JSON.parse(localStorage.getItem('clipstudio-favorites-'+state.user?.id)||'[]')}catch{return []}}
function oceanHub(){return workspace(`<section class="cs27-work"><div class="cs27-page-title"><span class="cs27-kicker">YOUR CREATIVE SPACE</span><h1>Workspace</h1><p>Find your projects and pick up where you left off.</p><button class="btn primary" data-page="studio">+ New creation</button></div><div class="cs27-work-links"><button data-page="library">My Projects <strong>${state.projects.length}</strong></button><button data-page="toolbox">Processing jobs ↗</button><button data-page="history">History ↗</button><button data-page="runner">Clip Runner ↗</button><button data-page="assistant">Assistant ↗</button></div><div class="section-head"><h2>Recent projects</h2><button class="btn outline" data-page="library">View all</button></div><div class="project-grid">${state.projects.slice(0,6).map(projectCard).join('')||'<p class="cs27-empty">No projects yet. Start your first creation in AI Studio.</p>'}</div></section>`);}
function analytics(){const total=state.projects.length;const exported=state.projects.filter(p=>p.status==='exported').length;const sources=state.projects.reduce((a,p)=>{const k=p.source_type||'other';a[k]=(a[k]||0)+1;return a;},{});return workspace(`<div class="page-title"><h1>Analytics Dashboard</h1><p>Private account statistics from Supabase. Not social-media view analytics.</p></div><div class="stats"><div class="stat"><span>Projects</span><strong>${total}</strong></div><div class="stat"><span>Exports logged</span><strong>${exported}</strong></div><div class="stat"><span>Activity events</span><strong>${state.activity.length}</strong></div></div><div class="panel"><h2>Source types</h2>${Object.entries(sources).map(([k,v])=>`<p>${esc(k)}: ${v}</p>`).join('')||'<p>No data yet.</p>'}</div>`);}
const featureCatalog=[
 ['AI Viral Moments','Planned — scoring is not a guarantee of virality'],['Automatic Captions','V13: timed speech captions, templates, size 18–400, MP4 burn-in via backend'],['AI Auto Reframe','Planned — current 9:16 crop does not track faces'],['Playlist Downloader','Playlist preview for up to 30 YouTube entries'],['Video Quality Selector','Available for single-video downloads'],['Download All as ZIP','Available for completed Shorts jobs'],['Resume Downloads','Planned — source-dependent'],['MP3 / WAV Export','Available for single-video downloads'],['Video Preview Editor','V13: dedicated Video Editor with local edits and auto captions'],['Live Progress Dashboard','Available during active generation'],['My Video Library','Project metadata in Supabase'],['Analytics Dashboard','Basic account metrics'],['Smart Queue','In-memory job queue'],['Dynamic Workers','Planned — fixed worker counts currently'],['Auto Cleanup','Basic temporary-job cleanup'],['Admin Panel','Planned — no insecure public admin controls'],['Permanent Domain','Requires your own domain and named Cloudflare Tunnel']
];
function playlistContent(){return `<div class="playlist-panel cs25-playlist" id="cs25-playlist" hidden><h2>YouTube Playlist</h2><p>Choose up to 100 videos per batch. Videos are processed one at a time. Return to select the remaining videos after your batch finishes.</p>
<div id="playlist-selection"><form id="playlist-inspector"><input type="hidden" id="playlist-url"><button type="submit" class="btn outline">Show playlist videos</button></form>
<div class="playlist-toolbar" id="playlist-toolbar" hidden><label class="check"><input type="checkbox" id="playlist-select-all"> <strong>Select up to 100</strong></label><span id="playlist-count"></span></div>
<div id="playlist-results" class="playlist-results" aria-live="polite"></div>
<div class="playlist-actions"><small class="cs28-rights-note">By downloading, you confirm permission to use the selected videos.</small><label>Format <select id="playlist-format"><option value="mp4">MP4 video</option><option value="mp3">MP3 audio</option></select></label><label>Quality <select id="playlist-quality"><option value="430">430p</option><option value="720" selected>720p HD</option><option value="1080">1080p</option></select></label><button type="button" class="btn primary" id="playlist-download-batch" disabled>⬇ Download selected</button><p id="playlist-download-status" role="status"></p><div id="playlist-download-links"></div></div></div><section id="playlist-progress-view" class="playlist-progress-view" hidden aria-live="polite"></section></div>
`;}
function playlist(){return downloads();}
function toolbox(){return workspace(`<div class="page-title"><h1>Processing jobs</h1><p>Track your requests and creator resources.</p></div><div class="panel"><h2>My processing jobs</h2><button type="button" class="btn outline" id="refresh-my-jobs">Refresh jobs</button><div id="my-jobs-results" aria-live="polite"></div><h2>Admin overview (authorized accounts only)</h2><button type="button" class="btn outline" id="admin-overview">Check admin overview</button><div id="admin-results" aria-live="polite"></div></div>`);}

function projectTool(p){for(const a of state.activity){if(a.project_id!==p.id||a.action!=='project_created')continue;try{const v=JSON.parse(a.details);if(['AI Shorts Generator','Video Editor'].includes(v.tool))return v.tool;}catch{}}return 'Source tool unknown';}
function projectCard(p){return `<article class="project-card"><button type="button" class="thumb v9-open" data-project="${esc(p.id)}" aria-label="Open project"><span>▶</span><small>9:16</small></button><div class="project-info"><button class="v9-project-title" data-project="${esc(p.id)}">${esc(p.title)}</button><div class="meta">${fmt(p.created_at)} · ${t(p.status)} · ${projectTool(p)}</div><div class="card-actions"><button data-favorite="${esc(p.id)}" aria-label="Toggle favorite">${oceanFavorites().includes(p.id)?"★":"☆"}</button><button class="danger" data-delete="${p.id}">${t('delete')}</button></div></div></article>`;}
const v10Tools=[['newclip','sparkles','AI Shorts Generator','Turn long videos into ready-to-share vertical Shorts'],['editor','film','Video Editor','Trim, edit and polish your footage'],['downloads','download','Social Media Downloader','Download permitted videos or entire YouTube playlists'],['music','music','Music Finder AI','Identify music from a video or link'],...creativeTools.filter(x=>x[0]!=='translate').map(x=>x[0]==='captions'?['captions','film','AI Subtitles & Translation','Generate automatic subtitles, translate speech and export SRT or MP4','VIDEO']:x),studioTool];
const toolGroups=[['AI creation',['studio']],['Video creation & editing',['newclip','editor','captions']],['Music & audio',['music','vocals','voice']],['Image & visual AI',['background','enhance']],['Downloads',['downloads']],['Conversion & utilities',['convert','compress']]];
function v10Cards(){return toolGroups.map(([title,ids])=>`<details class="cs14-group cs15-group" ${ids.includes(state.page)||title==='AI creation'?'open':''}><summary><span>${title}</span><small>${ids.length} tools</small></summary><div class="nova-grid">${ids.map(id=>{const [page,icon,name,desc]=v10Tools.find(x=>x[0]===id);return `<button class="nova-card v10-nav-${page}" ${page==='youtube'?'data-youtube':`data-page="${page}"`} data-search="${esc(name+' '+desc+' '+title)}"><div class="nova-card-art"><img src="/tool-art/${page}.svg" alt="" loading="lazy"></div><div class="nova-card-copy"><strong>${name}</strong><small>${desc}</small><span>↗</span></div></button>`}).join('')}</div></details>`).join('');}
function createDirectory(){return workspace(`<section class="cs27-directory"><div class="cs27-page-title"><span class="cs27-kicker">CLIPSTUDIO / TOOLKIT</span><h1>Explore all tools.</h1><p>Choose a dedicated workspace or create directly with a prompt.</p></div><div class="cs27-tool-list">${v10Tools.map(([id,icon,name,desc])=>`<button data-page="${id==='youtube'?'downloads':id}"><span class="cs27-tool-symbol">${studioSvg(icon)}</span><span><strong>${esc(name)}</strong><small>${esc(desc)}</small></span><span aria-hidden="true">↗</span></button>`).join('')}<button data-page="cloud"><span class="cs27-tool-symbol">✦</span><span><strong>Advanced studio</strong><small>Local generation and existing Google AI tools</small></span><span>↗</span></button><button data-page="runner"><span class="cs27-tool-symbol">${studioSvg('sparkles')}</span><span><strong>Clip Runner</strong><small>Play the ClipStudio offline runner game</small></span><span>↗</span></button><button data-page="assistant"><span class="cs27-tool-symbol">${studioSvg('wand')}</span><span><strong>Assistant</strong><small>Local ClipStudio assistant workspace</small></span><span>↗</span></button></div></section>`);}

function cs17Directory(){return `<section class="cs17-directory cs20-directory" data-cs17-directory><div class="cs17-dirhead"><div><span class="cs20-index">THE TOOLBOX</span><h2>All tools</h2></div><label class="cs17-search">${studioSvg('wand')}<input type="search" data-cs17-search placeholder="Find a tool…" aria-label="Search creative tools"></label></div><div class="cs17-filters" role="group" aria-label="Filter tools"><button type="button" data-cs17-filter="all" aria-pressed="true">All tools</button>${toolGroups.map(([title],i)=>`<button type="button" data-cs17-filter="${i}" aria-pressed="false">${title}</button>`).join('')}</div><p class="cs17-count" data-cs17-count role="status">${v10Tools.length} tools available</p>${toolGroups.map(([title,ids],i)=>`<section class="cs17-toolgroup" data-cs17-group="${i}"><h3><span class="cs20-group-num">0${i+1}</span>${title}<small>${ids.length} tools</small></h3><div class="cs17-grid">${ids.map(id=>cs20ToolCard(id,title,i)).join('')}</div></section>`).join('')}<p class="cs17-empty" data-cs17-empty hidden>No tools match your search. Try another word.</p></section>`;}

function cs20Artwork(){return `<div class="cs20-art" aria-hidden="true"><div class="cs20-art-grid"></div><div class="cs20-orbit cs20-orbit-a"></div><div class="cs20-orbit cs20-orbit-b"></div><div class="cs20-art-label">CLIPSTUDIO<br><small>CREATIVE SYSTEM / 01</small></div><div class="cs20-art-core"><svg viewBox="0 0 200 200" fill="none"><path d="M100 0v200M0 100h200M29 29l142 142M29 171L171 29M62 8l76 184M8 62l184 76M8 138L192 62M62 192L138 8" stroke="currentColor" stroke-width="14"/></svg></div><div class="cs20-art-tag cs20-art-tag-a"><b>01.</b> VIDEO <span>▶</span></div><div class="cs20-art-tag cs20-art-tag-b"><b>02.</b> IMAGE <span>◈</span></div><div class="cs20-art-tag cs20-art-tag-c"><b>03.</b> AUDIO <span>∿</span></div><small class="cs20-art-bottom">IDEAS IN MOTION &nbsp; / &nbsp; STUDIO 20</small></div>`;}
function cs20ToolCard(id,title,i,isPublic=false){const [page,icon,name,desc]=v10Tools.find(x=>x[0]===id);return `<button type="button" class="cs17-card cs20-tool v10-nav-${page} cs20-cat-${i}" ${isPublic?'data-auth="signup"':page==='youtube'?'data-youtube':`data-page="${page}"`} data-cs17-card data-keywords="${esc(name+' '+desc+' '+title)}"><span class="cs20-tool-icon">${studioSvg(icon)}</span><span class="cs20-tool-copy"><strong>${esc(name)}</strong><small>${esc(desc)}</small></span><span class="cs20-tool-arrow" aria-hidden="true">↗</span></button>`;}
function cs20PublicTools(){return `<div class="cs20-public-tools">${toolGroups.map(([title,ids],i)=>`<section><h3><span class="cs20-group-num">0${i+1}</span> ${title}</h3><div class="cs17-grid">${ids.map(id=>cs20ToolCard(id,title,i,true)).join('')}</div></section>`).join('')}</div>`;}
function cs20Workspace(view){const name=esc(state.profile?.display_name||state.user?.email?.split('@')[0]||'Creator');return workspace(`<section class="cs20-work"><div class="cs20-welcome"><div><span class="cs20-index">CREATIVE DESK / ${view==='home'?'OVERVIEW':'WORKSPACE'}</span><h1>${view==='home'?`Hello, ${name}.`:'Your ideas.<br>Your studio.'}</h1><p>Pick a starting point, or make something new with AI.</p><button class="btn primary" data-page="studio">✳ &nbsp; New creation ↗</button></div><div class="cs20-mini-art" aria-hidden="true"><svg viewBox="0 0 200 200" fill="none"><path d="M100 0v200M0 100h200M29 29l142 142M29 171L171 29M62 8l76 184M8 62l184 76M8 138L192 62M62 192L138 8" stroke="currentColor" stroke-width="14"/></svg><span>MAKE / MORE</span></div></div><div class="cs20-quick"><button data-page="studio" class="cs20-quick-ai"><span>01 / GENERATE</span><strong>AI Studio</strong><small>Start with a prompt</small><b>↗</b></button><button data-page="editor"><span>02 / EDIT</span><strong>Video Editor</strong><small>Shape your story</small><b>↗</b></button><button data-page="music"><span>03 / DISCOVER</span><strong>Music Finder</strong><small>Find the right track</small><b>↗</b></button></div><div class="cs20-activity"><button data-page="library">${studioSvg('folder')} <span><strong>${state.projects.length} saved projects</strong><small>View your work</small></span> ↗</button><button data-page="toolbox">${studioSvg('clock')} <span><strong>Processing jobs</strong><small>View your queue</small></span> ↗</button><button data-page="pricing">${studioSvg('crown')} <span><strong>Plans & credits</strong><small>Manage your balance</small></span> ↗</button></div>${cs17Directory()}<section class="cs20-import" id="ocean-drop"><div><span class="cs20-index">START WITH YOUR FOOTAGE</span><h2>Import a video.</h2><p>Drop a video here or choose a file to open AI Shorts Generator.</p></div><label class="btn primary">Choose video ↗<input id="ocean-file" type="file" accept="video/*" hidden></label></section><section class="cs20-recent"><div class="section-head"><h2>Recent projects</h2><button class="btn outline" data-page="library">View all ↗</button></div><div class="project-grid">${state.projects.slice(0,4).map(projectCard).join('')||'<p class="cs17-empty">No projects yet. Start a new creation to get going.</p>'}</div></section></section>`);}

function atlasDirectory(pub=false){return `<section class="atlas-directory" data-cs17-directory><div class="atlas-dir-top"><label class="atlas-search">${studioSvg('wand')}<input type="search" data-cs17-search placeholder="Search tools…" aria-label="Search tools"></label><span data-cs17-count>${v10Tools.length} tools available</span></div><div class="atlas-directory-body"><div class="atlas-categories" role="group" aria-label="Tool categories"><button data-cs17-filter="all" aria-pressed="true">All tools</button>${toolGroups.map(([title],i)=>`<button data-cs17-filter="${i}" aria-pressed="false">${title}</button>`).join('')}</div><div class="atlas-results">${toolGroups.map(([title,ids],i)=>`<section data-cs17-group="${i}"><h3>${esc(title)} <small>${ids.length}</small></h3><div>${ids.map(id=>{const [page,icon,name,desc]=v10Tools.find(x=>x[0]===id);return `<button type="button" class="atlas-tool" ${pub?`data-start-tool="${page}"`:page==='youtube'?'data-youtube':`data-page="${page}"`} data-cs17-card data-keywords="${esc(name+' '+desc+' '+title+' '+localize(name,state.lang)+' '+localize(desc,state.lang)+' '+localize(title,state.lang))}"><span class="cs25-card-art tone-${i}"><img src="/media-v25/${page}.png" alt="" loading="lazy"/></span><span class="cs25-card-copy"><strong>${esc(name)}</strong><small>${esc(desc)}</small><span class="cs25-card-open">Open tool ↗</span></span></button>`}).join('')}</div></section>`).join('')}<p data-cs17-empty hidden>No matching tools.</p></div></div></section>`;}
let cs17Cleanup=null;
function mountWorkspaceV17(){cs17Cleanup?.();cs17Cleanup=null;const shell=app.querySelector('.atlas-shell');if(shell){const toggles=shell.querySelectorAll('[data-cs17-menu]'),rail=shell.querySelector('#cs17-rail');const set=open=>{shell.classList.toggle('atlas-drawer-open',open);rail.inert=!open;toggles.forEach(b=>b.setAttribute('aria-expanded',String(open)));};toggles.forEach(b=>b.addEventListener('click',()=>set(!shell.classList.contains('atlas-drawer-open'))));shell.addEventListener('keydown',e=>{if(e.key==='Escape'&&shell.classList.contains('atlas-drawer-open')){set(false);shell.querySelector('.atlas-menu')?.focus();}});set(false);}const dir=app.querySelector('[data-cs17-directory]');if(!dir)return;let filter='all';const search=dir.querySelector('[data-cs17-search]');const update=()=>{const q=search.value.trim().toLowerCase();let count=0;dir.querySelectorAll('[data-cs17-group]').forEach(g=>{let visible=0;g.querySelectorAll('[data-cs17-card]').forEach(c=>{const show=(filter==='all'||filter===g.dataset.cs17Group)&&c.dataset.keywords.toLowerCase().includes(q);c.hidden=!show;if(show)visible++;});g.hidden=!visible;count+=visible;});dir.querySelector('[data-cs17-count]').textContent=`${count} tools available`;dir.querySelector('[data-cs17-empty]').hidden=count!==0;};search.addEventListener('input',update);dir.querySelectorAll('[data-cs17-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.cs17Filter;dir.querySelectorAll('[data-cs17-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update();});}

function studioHome(){return workspace(`<section class="ease-welcome"><div><span class="ease-kicker">WELCOME TO YOUR STUDIO</span><h1>What are we making?</h1><p>Find a tool and get straight to work.</p><button class="btn primary" data-page="studio">+ New creation</button></div><div class="ease-welcome-art" aria-hidden="true">${studioSvg('sparkles')}</div></section>${easeQuick()}<section class="ease-recent"><div class="ease-section-head"><div><h2>Recent projects</h2><p>Continue your work.</p></div><button class="btn outline" data-page="library">View all ↗</button></div>${state.projects.length?`<div class="project-grid">${state.projects.slice(0,4).map(projectCard).join('')}</div>`:`<div class="ease-empty"><span>${studioSvg('folder')}</span><p>No projects yet. Start a new creation to get going.</p><button class="btn outline" data-page="studio">New creation</button></div>`}</section><section class="ease-banner"><div><h2>Plans & credits</h2><p>Manage your balance and membership.</p></div><button class="btn outline" data-page="pricing">View plans</button><button class="btn outline" data-page="toolbox">Processing jobs</button></section>`);}
function dashboard(){const exports=state.projects.filter(p=>p.status==='exported').length;return workspace(`<section class="dashboard-spotlight"><div class="dashboard-spotlight-content"><span class="eyebrow">✦ YOUR CREATIVE SPACE</span><h1>${t('welcome')} <span class="dashboard-spark">✦</span></h1><p>${esc(state.profile?.display_name||state.user?.email||'')}</p><div class="dashboard-quick-actions"><button class="btn primary" data-page="newclip">✂ ${t('newclip')}</button><button class="btn outline" data-page="editor">🎬 Video Editor</button><button class="btn outline" data-page="downloads">⬇ ${mt('nav')}</button></div></div><div class="dashboard-spotlight-art" aria-hidden="true"><div class="dashboard-art-ring"><img src="/favicon.png" alt=""/></div><span>CREATE · CUT · SHARE</span></div></section><div class="stats"><div class="stat"><span>${t('total')}</span><strong>${state.projects.length}</strong><small>▣ Projects</small></div><div class="stat"><span>${t('exports')}</span><strong>${exports}</strong><small>↗ Exports</small></div><div class="stat"><span>${t('activity')}</span><strong>${state.activity.length}</strong><small>◷ Activity</small></div></div><div class="section-head"><h2>${t('recent')}</h2><button class="btn primary" data-page="newclip">+ ${t('newclip')}</button></div><div class="project-grid">${state.projects.length?state.projects.slice(0,6).map(projectCard).join(''):`<div class="empty">${t('empty')}</div>`}</div>`);}

function library(){return workspace(`<div class="section-head"><div><span class="eyebrow">YOUR WORK</span><h1>${t('library')}</h1></div><button class="btn primary" data-page="newclip">+ ${t('newclip')}</button></div><div class="project-grid">${state.projects.length?state.projects.map(projectCard).join(''):`<div class="empty">${t('empty')}</div>`}</div>`);}
function history(){return workspace(`<div class="page-title"><h1>${t('history')}</h1></div><div class="timeline">${state.activity.length?state.activity.map(a=>`<div class="timeline-row"><span class="timeline-dot"></span><div><strong>${esc(a.action.replaceAll('_',' '))}</strong><p>${esc(a.details||'')}</p><small>${fmt(a.created_at)}</small></div></div>`).join(''):`<div class="empty">${t('empty')}</div>`}</div>`);}
function editor(){return openCutPage({lang:state.lang,generated:!!state.generatedShort,legacy:!!state.editing});}

function newclip(){return workspace(`<div class="page-title"><span class="eyebrow">AI SHORTS</span><h1>✂ AI Shorts Generator</h1><p>Generate 8 automatic Shorts, track processing, and customize auto captions. Use Video Editor for manual cutting.</p></div><div class="panel v15-generator-page"><form id="project-form"><label>YouTube video URL<div class="smart-url"><input id="shorts-source-url" name="source" type="url" placeholder="https://www.youtube.com/watch?v=..." /><button type="button" class="btn outline smart-paste" data-url-target="shorts-source-url">Paste</button></div></label><label>Or upload a video<input id="video-file" name="file" type="file" accept="video/*" /></label><div class="v15-generator-preview"><video id="video-preview" controls playsinline></video></div><section class="auto-generator" style="padding:18px;margin:18px 0;border:1px solid #7a7a7a;border-radius:14px"><h2>① Video source · AI Shorts Generator</h2><p>Paste a public YouTube link OR choose a local file above. No start/end times needed. Requires the Windows backend.</p><h3 class="generator-small-heading">${gt('source')}</h3><div id="generator-video-preview" class="generator-video-preview" hidden></div><div id="generator-preview-status" class="generator-preview-status" role="status"></div>
<div class="v17-source-download"><strong>Optional · Download the full source video</strong><p>Download a copy to your device only if you want. This is independent of AI generation.</p>
<small class="cs28-rights-note">By downloading, you confirm permission to use this video.</small>
<button type="button" class="btn outline" id="generator-download-source">⬇ Download full video</button>
<div id="generator-download-status" role="status"></div><progress id="generator-download-progress" max="100" value="0" hidden></progress><div id="generator-download-result"></div></div><label class="atlas-watermark"><input type="checkbox" id="remove-watermark" disabled> Remove ClipStudio watermark <small data-watermark-note>Checking Pro membership…</small></label><label>Clip length <select id="auto-seconds"><option value="30">30 seconds</option><option value="15">15 seconds</option><option value="45">45 seconds</option><option value="60">60 seconds</option></select></label><fieldset class="subtitle-controls v13-captions"><legend>② Auto Captions · choose before generating</legend>
<p>Choose the style applied to the 8 generated Shorts. Captions are transcribed automatically during generation.</p>
<div class="caption-presets" role="group" aria-label="Caption templates">
<button type="button" class="caption-preset active" data-caption-template="viral"><strong>🔥 Viral Pop</strong><span>YELLOW · BOLD</span></button>
<button type="button" class="caption-preset" data-caption-template="minimal"><strong>Minimal</strong><span>WHITE · CLEAN</span></button>
<button type="button" class="caption-preset" data-caption-template="box"><strong>Box</strong><span>WHITE · BLACK BOX</span></button>
<button type="button" class="caption-preset" data-caption-template="cinema"><strong>Cinema</strong><span>GOLD · SERIF</span></button>
</div>
<div class="two-cols">

<label>Font<select id="caption-font"><option>Arial Black</option><option>Arial</option><option>Impact</option><option>Georgia</option></select></label>
<label>Color<input id="caption-color" type="color" value="#ffe34d" /></label>
<label>Font size (18–400 px)<input id="caption-size" type="number" min="18" max="400" value="40" step="1" /><input id="caption-size-range" type="range" min="18" max="400" value="40" /></label>
<label>Position<select id="caption-position"><option value="bottom">Bottom</option><option value="center">Center</option><option value="top">Top</option></select></label>
<label>Style<select id="caption-style"><option value="clean">Clean</option><option value="boxed">Word Box</option></select></label>
<label>Animation<select id="caption-animation"><option value="pop">Pop</option><option value="none">None</option></select></label>
</div>



</fieldset><fieldset class="facecam-layouts"><legend>③ Video layout · Facecam & Gameplay</legend><p>Automatic searches for a stable streamer webcam across the frame. If none is found, gameplay-only is used.</p><div class="facecam-layout-grid">${[['auto','Auto detect','Top if found'],['face_top','Facecam top','Gameplay below'],['face_center','Facecam center','Gameplay background'],['face_bottom','Facecam bottom','Gameplay above'],['face_left','Facecam left','Gameplay right'],['gameplay','Gameplay only','No webcam']].map(([id,name,detail])=>`<label class="facecam-layout-option"><input type="radio" name="video-layout" value="${id}" ${id==='auto'?'checked':''}/><span class="layout-icon ${id}"><i></i><b></b></span><strong>${name}</strong><small>${detail}</small></label>`).join('')}</div></fieldset><h3>④ Generate your 8 Shorts</h3><button class="btn primary" id="auto-generate" type="button">Generate 8 Shorts automatically</button><div id="auto-status" role="status" style="margin:12px 0"></div><div id="quota-feedback" class="quota-feedback" aria-live="polite"></div><div id="auto-results" style="display:grid;gap:14px"></div></section></form></div>`);}

const SOCIAL_PLATFORMS=['youtube','instagram','tiktok','facebook'];
const SOCIAL_PLACEHOLDERS={
 youtube:'https://www.youtube.com/watch?v=…',
 instagram:'https://www.instagram.com/reel/…',
 tiktok:'https://www.tiktok.com/@creator/video/…',
 facebook:'https://www.facebook.com/reel/…'
};
function mediaPlatformFromUrl(raw){
 try{
  const u=new URL(raw);if(u.protocol!=='https:')return '';
  const h=u.hostname.toLowerCase();
  if(['youtube.com','www.youtube.com','m.youtube.com','youtu.be'].includes(h))return 'youtube';
  if(['instagram.com','www.instagram.com','m.instagram.com','instagr.am','www.instagr.am'].includes(h))return 'instagram';
  if(['tiktok.com','www.tiktok.com','m.tiktok.com','vm.tiktok.com','vt.tiktok.com'].includes(h))return 'tiktok';
  if(['facebook.com','www.facebook.com','m.facebook.com','web.facebook.com','fb.watch','www.fb.watch','fb.com','www.fb.com'].includes(h))return 'facebook';
 }catch{}return '';
}
function mediaPlatformIcon(platform){
 const base='class="brand-svg" viewBox="0 0 32 32" width="34" height="34" role="img" aria-label="'+platform+'"';
 if(platform==='youtube')return `<svg ${base}><rect x="2" y="6" width="28" height="20" rx="6" fill="#FF0033"/><path d="m13 11 10 5-10 5Z" fill="#fff"/></svg>`;
 if(platform==='instagram')return `<svg ${base}><defs><linearGradient id="brand-instagram" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#ffd776"/><stop offset=".35" stop-color="#f34c65"/><stop offset=".7" stop-color="#c3299c"/><stop offset="1" stop-color="#6549c7"/></linearGradient></defs><rect x="2" y="2" width="28" height="28" rx="8" fill="url(#brand-instagram)"/><rect x="8" y="8" width="16" height="16" rx="5" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="16" cy="16" r="4.1" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="22" cy="10" r="1.4" fill="#fff"/></svg>`;
 if(platform==='tiktok')return `<svg ${base}><rect x="2" y="2" width="28" height="28" rx="7" fill="#101014"/><path d="M19 7c.2 5.1 2.7 6.6 6.4 6.6v4c-2.3 0-4.6-.9-6.4-2v7.1c0 7.3-11.7 7.6-11.7.1 0-4.4 3.8-7.1 8-6.1v4c-2.5-.8-4 1-4 2.9 0 3 4.7 3.3 4.7-.6V7Z" fill="#25F4EE" transform="translate(-1,1)"/><path d="M19 7c.2 5.1 2.7 6.6 6.4 6.6v4c-2.3 0-4.6-.9-6.4-2v7.1c0 7.3-11.7 7.6-11.7.1 0-4.4 3.8-7.1 8-6.1v4c-2.5-.8-4 1-4 2.9 0 3 4.7 3.3 4.7-.6V7Z" fill="#FE2C55" transform="translate(1,-1)"/><path d="M19 7c.2 5.1 2.7 6.6 6.4 6.6v4c-2.3 0-4.6-.9-6.4-2v7.1c0 7.3-11.7 7.6-11.7.1 0-4.4 3.8-7.1 8-6.1v4c-2.5-.8-4 1-4 2.9 0 3 4.7 3.3 4.7-.6V7Z" fill="#fff"/></svg>`;
 return `<svg ${base}><rect x="2" y="2" width="28" height="28" rx="7" fill="#0866FF"/><path d="M19 28V18h3.3l.5-4H19v-2.4c0-1.1.4-1.8 1.9-1.8H23V6.3c-.4-.1-1.8-.3-3.3-.3-3.4 0-5.6 2-5.6 5.7V14h-3v4h3v10Z" fill="#fff"/></svg>`;
}
function mediaPlatformPicker(){
 return `<div class="media-platform-picker"><strong class="media-platform-label">${mt('choosePlatform')}</strong><div class="media-platform-grid">${SOCIAL_PLATFORMS.map(platform=>`<button type="button" class="media-platform-choice ${state.mediaPlatform===platform?'selected':''}" data-platform="${platform}" aria-pressed="${state.mediaPlatform===platform}">${mediaPlatformIcon(platform)}<span>${platform==='youtube'?'YouTube':platform==='tiktok'?'TikTok':platform==='instagram'?'Instagram':'Facebook'}</span></button>`).join('')}</div></div>`;
}
function downloads(){return workspace(`<div class="page-title"><span class="eyebrow">CLIPSTUDIO · MEDIA</span><h1>Social Media Downloader</h1><p>One link for videos, Shorts, Reels and YouTube playlists.</p></div>
<div class="panel media-panel">
<form id="media-form">
${mediaPlatformPicker()}
<label>${mt('url')}<div class="smart-url"><input id="media-url" type="url" name="url" autocomplete="off" inputmode="url" placeholder="${SOCIAL_PLACEHOLDERS[state.mediaPlatform]}" required /><button type="button" class="btn outline smart-paste" data-url-target="media-url">Paste</button></div></label>
<div id="cs25-single-options"><div id="media-preview-status" class="media-muted" role="status">${mt('preview')}</div>
<div id="media-preview" class="media-preview" hidden></div>
<div class="media-options"><label>${mt('format')}<select name="format" id="media-format"><option value="mp4">MP4 — Video</option><option value="mp3">MP3 — Audio</option><option value="wav">WAV — Audio</option></select></label><label id="media-quality-field">${mt('quality')}<select name="quality" id="media-quality"><option value="430">430p</option><option value="720" selected>720p (HD)</option><option value="1080">1080p (Full HD)</option><option value="2160">4K (2160p)</option><option value="4320">8K (4320p)</option></select></label></div>
<div id="media-quality-note" class="media-muted">${mt('fallback')}</div><div class="media-muted">${mt('mp4Note')}</div>
<small class="cs28-rights-note">${mt('rights')}</small><input type="hidden" name="rights_confirmed" value="true">
<button class="btn primary media-start" id="media-start" type="submit">⬇ ${mt('download')}</button>
</div></form>
${playlistContent()}
<div id="media-status" class="media-status" role="status"></div>
<progress id="media-progress" max="100" value="0" hidden></progress>
<div id="media-result" class="media-result"></div>
<div id="quota-feedback" class="quota-feedback" aria-live="polite"></div>
<p class="media-muted media-warning">${mt('onlineWarning')}</p>
</div>`);}
function settings(){return workspace(`<div class="page-title"><h1>${t('settings')}</h1></div><div class="cs19-settings-tabs" role="group" aria-label="Settings sections"><button type="button" data-settings-tab="profile" aria-pressed="true">Profile & preferences</button><button type="button" data-settings-tab="billing" aria-pressed="false">Plans & billing</button><button type="button" data-settings-tab="privacy" aria-pressed="false">Privacy & support</button></div><section data-settings-panel="profile"><div class="panel settings-panel"><form id="settings-form"><h2>Personal profile</h2><p>${esc(state.user?.email||'')}</p><label>${t('profile')} — ${t('name')}<input name="display_name" maxlength="80" value="${esc(state.profile?.display_name||'')}" /></label><h2>Language & appearance</h2><label>${t('language')}<select name="language">${Object.entries(languages).map(([k,v])=>`<option value="${k}" ${state.lang===k?'selected':''}>${v}</option>`).join('')}</select></label><label>${t('appearance')}<select name="theme">${['system','dark','light'].map(k=>`<option value="${k}" ${state.theme===k?'selected':''}>${t(k)}</option>`).join('')}</select></label><button class="btn primary" type="submit">${t('saveSettings')}</button></form></div></section><section data-settings-panel="billing" hidden>${billingPage()}</section><section data-settings-panel="privacy" hidden><div class="panel settings-panel"><h2>Account & privacy</h2><p><button class="btn outline" data-page="privacy">Privacy policy</button> <button class="btn outline" data-page="contact">Contact support</button> <button class="btn outline" data-page="security">Security Center</button></p><div class="settings-foot">${esc(state.user?.email||'')}<button type="button" id="logout-settings" class="btn outline settings-logout">↪ ${t('logout')}</button></div></div></section>`);}

function securityCenterPage(){return workspace(`<div id="security-center-view">${createSecurityCenterView({overview:null,lang:state.lang})}</div><p id="security-center-service-status" class="media-muted" role="status" hidden></p>`);}
// Public informational pages. Review these policies against actual hosting and data practices before publishing.
const LEGAL_EMAIL='alaouirayane79@gmail.com';
const LEGAL_PHONE='0639682405';
// UI ad placeholder. Google AdSense verification code (if installed in index.html) is separate.
function advertisingSlot(){return `<aside class="advertising-slot" aria-label="Advertising space"><small>Advertising space · Ads are not enabled yet</small></aside>`;}
function googleSearch(){return `<form id="clipstudio-google-search" class="clipstudio-search" role="search" style="display:flex;gap:8px;align-items:center;max-width:580px;width:100%;margin:16px auto;padding:8px;border:1px solid var(--line,#655667);border-radius:14px;background:var(--panel,#211b23)"><input name="q" type="search" aria-label="Search Google" placeholder="Search the web with Google..." maxlength="300" required style="flex:1;min-width:0;padding:12px;border-radius:9px"/><button class="btn primary" type="submit">🔎 Search</button></form>`;}
function landingFooter(){return `<section class="cs-footer-v28" aria-label="Explore ClipStudio"><div class="cs-footer-columns"><div class="cs-footer-brand"><div class="cs-footer-logo">✦ ClipStudio</div><p>Make standout Shorts from your own videos. Create, edit and share in one workspace.</p><strong>FOLLOW US</strong><div class="cs-socials"><a href="https://www.instagram.com/clip.studio10/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" class="cs-social-dot"/></svg></a><a href="https://www.tiktok.com/@clip.studio10" target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2v12.4a4.4 4.4 0 1 1-4.4-4.4M14 3c.7 3.3 2.6 5.2 6 5.5"/></svg></a><a href="https://www.facebook.com/1.alaouioff" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 21V12h3l.5-4h-3.5V6.2c0-1.1.4-1.7 1.7-1.7H19V1.2A24 24 0 0 0 16.5 1C13.2 1 12 3 12 6v2H9v4h3v9"/></svg></a></div></div><div><h3>CREATE</h3><div class="cs14-footer-links">${v10Tools.map(x=>x[0]==='youtube'?`<button data-youtube>${x[2]}</button>`:`<button data-page="${x[0]}">${x[2]}</button>`).join('')}</div></div><div><h3>EXPLORE</h3><button data-scroll="features">Features</button><button data-page="how">How It Works</button><button data-page="runner">Clip Runner</button><button data-page="assistant">Assistant</button><button data-page="dashboard">Dashboard</button><button data-page="library">My Video Library</button></div><div><h3>SUPPORT</h3><button data-page="contact">Contact Us</button><button data-page="privacy">Privacy Policy</button><button data-page="terms">Terms of Service</button><button data-auth="signup">Start Creating</button></div></div></section>`;}
function legalFooter(){return `<style>
/* Minimal, transparent footer: only clickable links and search controls */
footer.legal-footer{background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;outline:0!important;min-height:0!important;padding:10px 16px 18px!important;margin:8px auto 0!important;display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;gap:12px 24px!important;width:100%!important;max-width:100%!important}
footer.legal-footer::before,footer.legal-footer::after{display:none!important}
footer.legal-footer nav{display:flex!important;align-items:center!important;justify-content:center!important;flex-wrap:wrap!important;gap:10px 22px!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important}
footer.legal-footer nav button{background:transparent!important;border:0!important;box-shadow:none!important;padding:6px 2px!important;text-decoration:underline;cursor:pointer}
footer.legal-footer .clipstudio-search{background:transparent!important;border:0!important;box-shadow:none!important;margin:0!important;padding:0!important;max-width:560px!important}
@media(max-width:700px){footer.legal-footer{gap:12px!important}footer.legal-footer .clipstudio-search{flex-basis:100%;max-width:100%!important}}
</style><footer class="legal-footer"><span class="clipstudio-copyright">© ${new Date().getFullYear()} ClipStudio</span>${googleSearch()}<nav aria-label="Legal and contact"><button type="button" data-page="privacy">Privacy Policy</button><button type="button" data-page="terms">Terms of Service</button><button type="button" data-page="contact">Contact Us</button><button type="button" data-page="how">How It Works</button></nav></footer>`;}
function legalPage(kind){
 const privacy=`<h1>Privacy Policy</h1><p class="legal-note">Last updated: 22 November 2026.</p>
 <h2>Information we process</h2><p>When you use ClipStudio, we may process your account email, account identifier, profile name, project details (such as titles, clip times and status), and activity records. When you request video features, video links, uploaded files and related job information may also be processed.</p>
 <h2>How we use information</h2><p>We use this information to sign users in, save project information, provide requested editing and processing features, track job status, respond to support requests, maintain service security and investigate technical errors.</p>
 <h2>Hosting and service providers</h2><p>ClipStudio's website is hosted using Cloudflare. Supabase is used for user authentication and account or project records. When you choose cloud AI, the prompt, recent conversation context and any relevant attached image or extracted document text are transmitted to Cloudflare Workers AI. Do not submit confidential files without authorization. Some video edits may happen in your browser; server-assisted features may send video files or links to a configured ClipStudio processing backend. These providers may process the information required to deliver their services.</p>
 <h2>Video files and retention</h2><p>Video-processing jobs may create temporary files on the processing server. They are subject to the backend's configured cleanup and retention settings. Do not rely on ClipStudio as permanent video storage; keep your own copies. Account and project records may remain while your account is in use, unless deleted or otherwise required to be retained under applicable rules.</p>
 <h2>Browser storage, cookies and advertising</h2><p>ClipStudio uses browser storage for login sessions and interface preferences such as language and appearance. The website may load Google AdSense code while being connected to Google for review, even when advertising has not yet been approved or displayed. If ads are activated, Google and its advertising partners may use or read cookies, IP addresses, web beacons or similar identifiers to serve and measure ads. Learn more in <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google's explanation of partner-site data use</a> and manage personalized advertising through <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">Google My Ad Center</a>. Where applicable, consent choices must be presented before optional advertising technologies are enabled.</p>
 <h2>Your choices and data requests</h2><p>You can adjust browser preferences and, subject to applicable requirements, request access to or deletion of information associated with your ClipStudio account by contacting us. To help us handle your request, use the email associated with your account; do not send passwords or private access tokens.</p>
 <h2>Security and changes</h2><p>We take reasonable measures to protect information, but no online service can guarantee complete security. We may update this policy as the site's features and providers change, and will show the updated date here.</p>
 <h2>Contact</h2><p>For privacy questions or requests, email <a href="mailto:${LEGAL_EMAIL}">${LEGAL_EMAIL}</a>.</p>`;
 const terms=`<h1>Terms of Service</h1><p class="legal-note">Last updated: 22 November 2026.</p>
 <h2>Using ClipStudio</h2><p>ClipStudio provides video editing, clipping, and processing tools. Some features require sign-in and an available processing backend. You must use the service lawfully and follow applicable platform rules.</p>
 <h2>Content and permissions</h2><p>Only submit videos and links that you own or are authorized to process, download or share. You remain responsible for the content you submit and for checking any generated clips before publishing them. ClipStudio does not grant rights to third-party content.</p>
 <h2>Accounts and fair use</h2><p>Keep your sign-in credentials secure. Automated abuse, circumventing usage limits, or disrupting other users and services is prohibited. Actual processing limits and feature availability depend on the deployed backend.</p>
 <h2>Processing and availability</h2><p>Requests may fail because of file formats, external platform restrictions, network errors, limited resources or an unavailable server. Automatic captions and other generated results can contain mistakes and are not guaranteed to be accurate or suitable for any particular purpose.</p>
 <h2>Updates and contact</h2><p>We may revise these terms and display a new update date. If you have questions or need assistance, contact <a href="mailto:${LEGAL_EMAIL}">${LEGAL_EMAIL}</a>.</p>`;
 const contact=`<h1>Help & Support</h1><p>Contact our team or read the help guide.</p><button class="btn primary" data-live-support>Live support</button> <button class="btn outline" data-page="how">Help guide & FAQ</button><p><a href="https://www.instagram.com/clip.studio10/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.tiktok.com/@clip.studio10" target="_blank" rel="noopener">TikTok</a></p><p>For support, feedback, privacy questions, or business inquiries, contact us using the details below.</p><div class="contact-options"><a href="mailto:${LEGAL_EMAIL}">✉ ${LEGAL_EMAIL}</a><a href="tel:+212639682405">☎ ${LEGAL_PHONE}</a></div><p class="legal-note">For technical support, include the feature name and the error message. Do not email passwords, private API keys, or access tokens.</p>`;
 const how=`<h1>How ClipStudio Works</h1><p>ClipStudio helps creators turn their own videos into short-form clips, edit videos and prepare downloads. Follow the steps below to get started.</p>
 <h2>1. Upload a video or paste a link</h2><p>Sign in and open AI Shorts Generator. Choose a video file from your device or enter a supported public YouTube link. Only use content you own or have permission to process.</p>
 <h2>2. Choose your Shorts settings</h2><p>Select the clip length, caption appearance and video layout. The generator can analyze speech and select segments, depending on backend availability and the source video.</p>
 <h2>3. Generate and review your clips</h2><p>Start generation and follow the progress indicators. When processing finishes, review the generated Shorts. Automatic selections and captions may need corrections.</p>
 <h2>4. Edit and download</h2><p>Use Video Editor to trim clips and adjust visual or audio settings. Export available results to your device and check the final file before publishing to YouTube Shorts, Instagram Reels or TikTok.</p>
 <h2>Other ClipStudio tools</h2><p>The Social Downloader can prepare supported video or audio downloads where permitted. Your video library stores project information; do not treat it as permanent storage for original video files.</p>
 <h2>Frequently asked questions</h2><h3>Do I need an account?</h3><p>Yes. Workspace features require sign-in.</p><h3>Can I upload my own video?</h3><p>Yes. You can select a local video file in AI Shorts Generator.</p><h3>How many Shorts can I generate?</h3><p>The current generator interface offers up to eight Shorts per generation. Actual results depend on source length, available processing and account limits.</p><h3>What if processing fails?</h3><p>Check your connection, source file and whether the processing server is available. Try a smaller supported video or contact support.</p><h3>Can I process somebody else's video?</h3><p>Only if you have the required rights or permission.</p><h3>Where can I get help?</h3><p>Visit the <button type="button" data-page="contact" class="btn outline">Contact</button> page.</p>`;
 const content=kind==='privacy'?privacy:kind==='terms'?terms:kind==='how'?how:contact;
 const labels={en:{back:'Back',home:'Home',account:'Log in',studio:'Dashboard'},fr:{back:'Retour',home:'Accueil',account:'Connexion',studio:'Tableau de bord'},ar:{back:'رجوع',home:'الرئيسية',account:'تسجيل الدخول',studio:'لوحة التحكم'},es:{back:'Volver',home:'Inicio',account:'Iniciar sesión',studio:'Panel'}}[state.lang]||{back:'Back',home:'Home',account:'Log in',studio:'Dashboard'};
 // This self-contained style needs no change to src/style.css.
 const legalNavStyle=`<style>
 .legal-quicknav{position:fixed;top:112px;left:16px;z-index:35;display:flex;flex-direction:column;gap:8px;max-width:180px}
 .legal-quicknav button{display:flex;align-items:center;justify-content:flex-start;gap:8px;min-height:43px;padding:10px 15px;border:1px solid var(--line,#655667);border-radius:12px;background:var(--panel,#211b23);color:var(--text,#fff);font:inherit;font-size:14px;font-weight:650;cursor:pointer;box-shadow:0 6px 20px #0002;transition:transform .15s,border-color .15s}
 .legal-quicknav button:hover{transform:translateY(-1px);border-color:var(--orange,#ff8a32)}
 .legal-quicknav button:focus-visible{outline:3px solid var(--orange,#ff8a32);outline-offset:2px}
 .legal-quicknav button:first-child{background:var(--grad,linear-gradient(110deg,#ff9c35,#fa398f));border-color:transparent;color:#1a1019}
 @media(max-width:1199px){.legal-quicknav{position:static;max-width:none;flex-direction:row;flex-wrap:wrap;gap:8px;margin:0 0 16px}.legal-quicknav button{flex:0 0 auto}}
 @media(max-width:480px){.legal-quicknav button{font-size:12px;padding:9px 11px;min-height:40px}}
 </style>`;
 const quickNav=`<nav class="legal-quicknav" aria-label="ClipStudio page navigation"><button type="button" data-legal-back>← ${labels.back}</button><button type="button" data-page="${state.user?'home':'welcome'}">⌂ ${labels.home}</button>${state.user?`<button type="button" data-page="dashboard">▦ ${labels.studio}</button>`:`<button type="button" data-auth="login">↪ ${labels.account}</button>`}</nav>`;
 return `${state.user?'':header()}${legalNavStyle}<main class="legal-page">${quickNav}<article class="panel legal-content">${content}</article></main>${legalFooter()}`;
}
// V24 - Desktop sidebar can collapse without re-rendering forms or video previews.
// V25 — One menu control, always next to the ClipStudio FREE logo.
// The logo stays visible; the workspace navigation alone collapses.
// Keep the editor DOM mounted to preserve video uploads and in-progress edits.
function updateStudioMenuButton(){
 const btn=document.querySelector('#sidebar-collapse');
 if(!btn)return;
 const wide=window.matchMedia('(min-width:1181px)').matches;
 const expanded=wide?!state.sidebarCollapsed:state.menuOpen;
 btn.setAttribute('aria-expanded',String(expanded));
 btn.setAttribute('aria-label',expanded?'Hide Workspace':'Show Workspace');
 btn.setAttribute('title',expanded?'Hide Workspace':'Show Workspace');
}
function closeStudioOverlay(){
 state.menuOpen=false;
 document.querySelector('#studio-sidebar')?.classList.remove('menu-open');
 document.querySelector('#menu-backdrop')?.classList.remove('show');
 updateStudioMenuButton();
}
function toggleStudioMenu(){
 const wide=window.matchMedia('(min-width:1181px)').matches;
 if(wide){
  state.sidebarCollapsed=!state.sidebarCollapsed;
  localStorage.setItem('clipstudio-sidebar-collapsed',state.sidebarCollapsed?'1':'0');
  document.querySelector('.studio-shell-v25')?.classList.toggle('sidebar-collapsed',state.sidebarCollapsed);
 }else{
  state.menuOpen=!state.menuOpen;
  document.querySelector('#studio-sidebar')?.classList.toggle('menu-open',state.menuOpen);
  document.querySelector('#menu-backdrop')?.classList.toggle('show',state.menuOpen);
 }
 updateStudioMenuButton();
}
function reviewsPage(){return workspace('<section id="cs-reviews-page" class="cs-reviews"></section>');}
function prepareReviewMounts(){
 if(!['welcome','home'].includes(state.page))return;
 const main=app.querySelector('main');if(!main)return;
 const section=document.createElement('section');section.className='cs-review-home';section.setAttribute('aria-labelledby','cs-review-home-heading');
 section.innerHTML='<div class="cs-review-home-head"><div><span class="cs-reviews-kicker">CLIPSTUDIO / COMMUNITY</span><h2 id="cs-review-home-heading">Creator reviews</h2></div><button type="button" class="btn outline" data-page="reviews">Read reviews</button></div><div id="cs-review-home-summary"></div>';
 main.append(section);
}
function mountCurrentReviews(){
 const page=app.querySelector('#cs-reviews-page');
 if(page)void mountReviewsPage({container:page,supabase,user:state.user,onSignIn:()=>{sessionStorage.setItem('clipstudio-next-tool','reviews');state.authMode='login';navigate('auth');}});
 const summary=app.querySelector('#cs-review-home-summary');
 if(summary)void mountReviewsSummary({container:summary,supabase});
}
let openCutCleanup=null;
let openCutSession=null;
function render(){applyTheme();if(state.user&&state.page==='editor'){
 const key=String(state.user.id)+'|'+state.lang+'|'+String(state.editing||'');
 if(openCutSession?.key===key&&openCutSession?.generated===state.generatedShort&&app.querySelector('[data-oc-root]'))return;
 openCutCleanup?.();cs17Cleanup?.();cs17Cleanup=null;csRunnerCleanup?.();csRunnerCleanup=null;csAssistantCleanup?.();csAssistantCleanup=null;mountSupportChat();openCutSession={key,generated:state.generatedShort};app.innerHTML=editor();
 openCutCleanup=mountOpenCut({root:app,lang:state.lang,onBack:()=>navigate('create'),onStudio:()=>navigate('studio'),file:state.generatedShort?.file,getSession:()=>supabase.auth.getSession(),userId:state.user.id});return;
 }openCutCleanup?.();openCutCleanup=null;openCutSession=null;app.innerHTML=(['privacy','terms','contact','how'].includes(state.page)?legalPage(state.page):state.page==='runner'?clipRunnerPage():state.page==='assistant'?assistantPage():(state.user?({home:oceanHub,dashboard:oceanHub,create:createDirectory,studio:()=>workspace(flowPage(null,state.lang)),...Object.fromEntries(creativeTools.map(x=>[x[0],()=>workspace(creativePage(x[0]))])),blog:()=>oceanExtras("blog"),pricing:()=>workspace(billingPage()),cloud:()=>workspace(studioPage()),favorites:()=>oceanExtras("favorites"),library,history,newclip,editor,downloads,music:()=>workspace(musicFinderPage()),analytics,playlist,toolbox,settings,security:securityCenterPage,reviews:reviewsPage,welcome:landing}[state.page]||studioHome)():state.page==='auth'?auth():state.page==='pricing'?header()+`<main class="prism-public nova-public">${publicPricingPage()}</main>`:state.page==='blog'?oceanExtras('blog'):state.page==='reviews'?reviewsPage():landing()))+(!['privacy','terms','contact','how'].includes(state.page)?(state.user?(state.page==='welcome'?legalFooter():''):legalFooter()):'')+(state.notice?`<div class="toast ${state.error?'error':''}" role="status">${esc(state.notice)} <button id="close-toast">×</button></div>`:'');prepareReviewMounts();wire();mountCurrentReviews();mountPromoVideos();mountSupportChat();mountClipRunnerSection();mountAssistantSection();translateUI();if(state.page==='settings')mountTour({user:state.user,lang:state.lang,page:state.page,manualOnly:true});if(state.user&&state.page==='music')mountMusicFinder({api:GENERATOR_API,headers:generatorHeaders,user:state.user});if(state.user&&state.page==='security')mountSecurityCenter();}
document.addEventListener('cs24-upgrade',()=>{if(state.user){setPage('pricing');document.querySelector('.cs19-pro-plan')?.scrollIntoView({block:'nearest'});}});
function mountWatermark21(){const box=document.querySelector('#remove-watermark');if(!box||!state.user)return;const label=box.closest('label');mountWatermark({api:GENERATOR_API,headers:generatorHeaders,user:state.user},label.parentElement,label);}

function wire(){mountFlow({api:GENERATOR_API,headers:generatorHeaders,user:state.user});mountWorkspaceV17();mountWatermark21();for(const host of [document.querySelector('#media-form'),document.querySelector('.playlist-actions'),document.querySelector('#generator-download-source')?.parentElement])if(host)mountAutomaticWatermark({api:GENERATOR_API,headers:generatorHeaders,user:state.user},host);document.querySelectorAll("[data-settings-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-settings-tab]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));document.querySelectorAll("[data-settings-panel]").forEach(x=>x.hidden=x.dataset.settingsPanel!==b.dataset.settingsTab);});mountBilling({api:GENERATOR_API,headers:generatorHeaders,user:state.user});mountAccountV19({api:GENERATOR_API,headers:generatorHeaders,user:state.user,navigate:setPage});mountLegacyProgress(app);if(state.page==='cloud'){mountStudio({api:GENERATOR_API,headers:generatorHeaders,user:state.user});mountStudioV19({api:GENERATOR_API,headers:generatorHeaders,user:state.user,navigate:setPage});}mountCreative({api:GENERATOR_API,headers:generatorHeaders,user:state.user});document.querySelector("#v10-search")?.addEventListener("input",e=>{const q=e.target.value.toLowerCase();document.querySelectorAll("[data-search]").forEach(b=>b.hidden=!b.dataset.search.toLowerCase().includes(q));document.querySelectorAll(".cs14-group").forEach(g=>{g.hidden=!g.querySelector("[data-search]:not([hidden])");if(q&&!g.hidden)g.open=true;else if(!q)g.open=g.querySelector('[data-page=studio]')!==null;});});document.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>{const p=state.projects.find(x=>String(x.id)===b.dataset.project);if(!p)return;const d=document.createElement('dialog');d.className='v9-project-dialog';d.innerHTML=`<h2 data-user-content>${esc(p.title)}</h2><p>${esc(projectTool(p))} · ${fmt(p.created_at)}</p><p>Saved project metadata. Local video files may need to be selected again.</p><div class="v9-dialog-actions"><button class="btn primary" data-open-editor>Open OpenCut (new project)</button><button class="btn outline" data-open-shorts>Open in AI Shorts</button><button class="btn outline" data-close>Close</button></div>`;document.body.append(d);d.addEventListener('close',()=>d.remove());d.querySelector('[data-close]').onclick=()=>d.close();for(const [selector,page] of [['[data-open-editor]','editor'],['[data-open-shorts]','newclip']])d.querySelector(selector).onclick=()=>{d.close();state.editing=p.id;state.selectedFile=null;state.generatedShort=null;setPage(page);if(page==='newclip'){const input=document.querySelector('#shorts-source-url');if(input&&p.source_url){input.value=p.source_url;input.dispatchEvent(new Event('input'));}}};d.showModal();});document.querySelectorAll('.v8-tools').forEach(d=>{d.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')d.open=true});d.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')d.open=false});d.querySelector('summary').addEventListener('click',e=>{if(matchMedia('(hover:hover)').matches){e.preventDefault();d.open=true;}});});document.querySelectorAll('[data-youtube]').forEach(b=>b.onclick=()=>{state.mediaPlatform='youtube';setPage(state.user?'downloads':'auth');});document.querySelector('[data-live-support]')?.addEventListener('click',()=>{openTawkSupport();});const drop=document.querySelector('#ocean-drop');const openFile=file=>{if(!file||!file.type.startsWith('video/'))return;state.editing=null;state.generatedShort=null;setPage('newclip');const input=document.querySelector('#video-file');if(input){const dt=new DataTransfer();dt.items.add(file);input.files=dt.files;input.dispatchEvent(new Event('change'));}};document.querySelector('#ocean-file')?.addEventListener('change',e=>openFile(e.target.files[0]));drop?.addEventListener('dragover',e=>e.preventDefault());drop?.addEventListener('drop',e=>{e.preventDefault();openFile(e.dataTransfer.files[0])});document.querySelectorAll('[data-favorite]').forEach(b=>b.onclick=()=>{const id=b.dataset.favorite;const ids=oceanFavorites();localStorage.setItem('clipstudio-favorites-'+state.user?.id,JSON.stringify(ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]));render()});document.querySelector('#workspace-quick-search')?.addEventListener('submit',event=>{event.preventDefault();const q=event.currentTarget.elements.q.value.trim();if(!q)return;let target;if(/^https?:\/\//i.test(q))target=q;else if(/^(localhost|[\w-]+(?:\.[\w-]+)+)(?:[\/:?#]|$)/i.test(q)&&!q.includes(' '))target='https://'+q;else target='https://www.google.com/search?q='+encodeURIComponent(q);if(!/^https?:\/\//i.test(target))return;window.open(target,'_blank','noopener,noreferrer');});document.querySelector('#clipstudio-google-search')?.addEventListener('submit',event=>{event.preventDefault();const query=event.currentTarget.elements.q.value.trim();if(query)window.open('https://www.google.com/search?q='+encodeURIComponent(query),'_blank','noopener,noreferrer');});document.querySelector('[data-legal-back]')?.addEventListener('click',returnFromLegalPage);initSmartPaste();document.querySelector('#sidebar-collapse')?.addEventListener('click',toggleStudioMenu);document.querySelector('#menu-backdrop')?.addEventListener('click',closeStudioOverlay);document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{const page=b.dataset.page;if(!state.user&&!['welcome','privacy','terms','contact','how','home','pricing','blog','runner','assistant','reviews'].includes(page)){if(PRIVATE_PAGES.has(page))sessionStorage.setItem('clipstudio-next-tool',page);state.authMode='login';setPage('auth');}else{if(page==='newclip'||page==='editor'){state.editing=null;state.selectedFile=null;state.generatedShort=null;}setPage(page);}});document.querySelectorAll('[data-auth]').forEach(b=>b.onclick=()=>{state.authMode=b.dataset.auth;setPage('auth');});document.querySelectorAll('[data-scroll]').forEach(b=>b.onclick=()=>{const id=b.dataset.scroll;if(!document.getElementById(id)){if(state.user){navigate('create');return;}navigate('welcome');}document.getElementById(id)?.scrollIntoView({behavior:'smooth'});});document.querySelectorAll('[data-start-tool]').forEach(b=>b.onclick=()=>{const page=b.dataset.startTool==='youtube'?'downloads':b.dataset.startTool;if(!PRIVATE_PAGES.has(page))return;if(state.user){navigate(page);return;}sessionStorage.setItem('clipstudio-next-tool',page);state.authMode='login';navigate('auth');});document.querySelectorAll('#quick-lang').forEach(sel=>sel.onchange=async()=>{const lang=sel.value;if(!dict[lang])return;state.lang=lang;localStorage.setItem('clipstudio-lang',lang);if(state.user&&supabase){const uid=state.user.id;const {error}=await supabase.from('profiles').update({language:lang,updated_at:new Date().toISOString()}).eq('id',uid);if(error){state.notice='Language saved on this device only.';state.error=true;}else if(state.profile)state.profile.language=lang;}render();});document.querySelector('#theme-cycle')?.addEventListener('click',()=>{state.theme=state.theme==='system'?'dark':state.theme==='dark'?'light':'system';localStorage.setItem('clipstudio-theme',state.theme);render();});document.querySelectorAll('#logout,#logout-top,#logout-mobile,#logout-settings').forEach(b=>b.onclick=async()=>{const {error}=await supabase.auth.signOut();if(error)flash(safeError(error),true);});document.querySelector('#close-toast')?.addEventListener('click',()=>{state.notice='';render();});document.querySelector('#auth-form')?.addEventListener('submit',submitAuth);document.querySelector('#google')?.addEventListener('click',async()=>{if(!supabase)return flash(t('notConfigured'),true);const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/'} });if(error)flash(safeError(error),true);});document.querySelector('#project-form')?.addEventListener('submit',saveProject);document.querySelector('#video-file')?.addEventListener('change',e=>{state.selectedFile=e.target.files?.[0]||null;const v=document.querySelector('#video-preview');if(v){if(v.dataset.blob)URL.revokeObjectURL(v.dataset.blob);if(state.selectedFile){v.src=URL.createObjectURL(state.selectedFile);v.dataset.blob=v.src;document.querySelector('.preview-placeholder')?.remove();}else v.removeAttribute('src');}updateGeneratorLocalIndicator();if(state.page==='editor')initV15TimelineSource();});document.querySelector('#export-video')?.addEventListener('click',exportClip);document.querySelector('#auto-generate')?.addEventListener('click',generateEightShorts);initGeneratorSourcePreview();initV17OptionalDownload();initV17PreviewRatio();if(state.page==='newclip'){initSubtitlePreview();initV13Captions();}initMediaPage();initV10Tools();initV11Tools();mountUnifiedDownload();if(state.page==='newclip'||state.page==='editor'||state.page==='downloads')refreshQuota();document.querySelector('#settings-form')?.addEventListener('submit',saveSettings);document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>deleteProject(b.dataset.delete));document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{state.editing=b.dataset.edit;state.selectedFile=null;setPage('newclip');});}
async function submitAuth(e){e.preventDefault();if(!supabase)return flash(t('notConfigured'),true);const b=e.submitter;b.disabled=true;const fd=new FormData(e.currentTarget),email=String(fd.get('email')||'').trim(),password=String(fd.get('password')||'');try{let res;if(state.authMode==='login')res=await supabase.auth.signInWithPassword({email,password});else if(state.authMode==='signup')res=await supabase.auth.signUp({email,password,options:{emailRedirectTo:location.origin+'/email-confirmed.html',data:{display_name:String(fd.get('name')||'')}}});else if(state.authMode==='reset')res=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/'});else res=await supabase.auth.updateUser({password});if(res.error)throw res.error;if(state.authMode==='reset')flash(t('resetSent'));else if(state.authMode==='signup')flash(t('signupSent'));else if(state.authMode==='update'){state.authMode='login';flash(t('saved'));}else if(res.data?.user)await signedIn(res.data.user);}catch(err){flash(safeError(err),true);}finally{b.disabled=false;}}
async function signedIn(user){state.user=user;const route=routeFromPath(location.pathname);const pending=sessionStorage.getItem('clipstudio-next-tool');sessionStorage.removeItem('clipstudio-next-tool');const destination=(PRIVATE_PAGES.has(pending)||pending==='reviews')?pending:(PRIVATE_PAGES.has(route.page)||['privacy','terms','contact','how','pricing','blog','runner','assistant','reviews'].includes(route.page))?route.page:'home';state.page=destination;state.notice='';await loadData();navigate(destination,{replace:true});}
async function loadData(){if(!supabase||!state.user)return;const uid=state.user.id;const [pr,ps,act]=await Promise.all([supabase.from('profiles').select('*').eq('id',uid).maybeSingle(),supabase.from('projects').select('*').order('created_at',{ascending:false}).limit(200),supabase.from('activity').select('*').order('created_at',{ascending:false}).limit(200)]);if(pr.error||ps.error||act.error){state.notice='Database not ready: run supabase/schema.sql in Supabase SQL Editor. '+safeError(pr.error||ps.error||act.error);state.error=true;}state.profile=pr.data||null;state.projects=ps.data||[];state.activity=act.data||[];if(!state.profile&&!pr.error){const name=state.user.user_metadata?.display_name||state.user.user_metadata?.full_name||'';const {error}=await supabase.from('profiles').insert({id:uid,display_name:name,language:state.lang,theme:state.theme});if(!error)state.profile={id:uid,display_name:name,language:state.lang,theme:state.theme};}if(state.profile){state.lang=dict[state.profile.language]?state.profile.language:state.lang;state.theme=state.profile.theme||'light';localStorage.setItem('clipstudio-lang',state.lang);localStorage.setItem('clipstudio-theme',state.theme);}}
async function logActivity(action,projectId,details){const {error}=await supabase.from('activity').insert({user_id:state.user.id,project_id:projectId,action,details});if(error)console.warn('Activity log:',safeError(error));}
async function saveProject(e){e.preventDefault();const f=new FormData(e.currentTarget);const title=String(f.get('title')||'').trim(),source=String(f.get('source')||'').trim(),start=Number(f.get('start')),end=Number(f.get('end'));if(!title||!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start)return flash('Check title and clip time range.',true);const data={user_id:state.user.id,title,source_url:source||null,source_type:source?'youtube':'upload',clip_start:start,clip_end:end,updated_at:new Date().toISOString()};try{let res;if(state.editing)res=await supabase.from('projects').update(data).eq('id',state.editing).select().single();else res=await supabase.from('projects').insert(data).select().single();if(res.error)throw res.error;await logActivity(state.editing?'project_updated':'project_created',res.data.id,JSON.stringify({title,tool:state.page==='editor'?'Video Editor':'AI Shorts Generator'}));state.editing=res.data.id;await loadData();flash(t('saved'));}catch(err){flash(safeError(err),true);}}
async function deleteProject(id){if(!window.confirm(t('confirmDelete')))return;const title=state.projects.find(p=>p.id===id)?.title||'';const {error}=await supabase.from('projects').delete().eq('id',id);if(error)return flash(safeError(error),true);await logActivity('project_deleted',null,title);await loadData();render();}
async function saveSettings(e){e.preventDefault();const f=new FormData(e.currentTarget);const lang=String(f.get('language')),theme=String(f.get('theme'));const data={id:state.user.id,display_name:String(f.get('display_name')||'').slice(0,80),language:lang,theme,updated_at:new Date().toISOString()};const {error}=await supabase.from('profiles').upsert(data);if(error)return flash(safeError(error),true);state.profile=data;state.lang=lang;state.theme=theme;localStorage.setItem('clipstudio-lang',lang);localStorage.setItem('clipstudio-theme',theme);flash(t('profileSaved'));}
let ffmpegInstance=null;
let ffmpegToolsPromise=null;
function loadFFmpegTools(){
 if(!ffmpegToolsPromise){
  ffmpegToolsPromise=Promise.all([import('@ffmpeg/ffmpeg'),import('@ffmpeg/util')])
   .then(([ffmpeg,utils])=>({FFmpeg:ffmpeg.FFmpeg,fetchFile:utils.fetchFile,toBlobURL:utils.toBlobURL}))
   .catch(error=>{ffmpegToolsPromise=null;throw error;});
 }
 return ffmpegToolsPromise;
}
function parseCaptionCues(){
 const raw=document.querySelector('#caption-cues')?.value||'';
 const cues=[];
 for(const line of raw.split(/\\r?\\n/)){
  const match=line.match(/^\\s*(\\d+(?:\\.\\d+)?)\\s*\\|\\s*(\\d+(?:\\.\\d+)?)\\s*\\|\\s*(.+)$/);
  if(match){const start=Number(match[1]),end=Number(match[2]);if(end>start&&end-start<60)cues.push({start,end,text:match[3].slice(0,200)});}
 }
 return cues.slice(0,1500);
}
function initSubtitlePreview(){
 const overlay=document.querySelector('#caption-overlay');if(!overlay)return;
 const video=document.querySelector('#video-preview');
 const ids=['text','style','font','color','size','animation','position'];
 const els=Object.fromEntries(ids.map(id=>[id,document.querySelector('#caption-'+id)]));
 function update(){
  const size=Math.max(18,Math.min(400,Number(els.size?.value)||40));
  const cues=parseCaptionCues(),current=video?.currentTime||0;
  const cue=cues.find(c=>current>=c.start&&current<c.end);
  const phrase=cue?cue.text:(cues.length?'':(els.text?.value||'YOUR NEXT VIRAL MOMENT'));
  const words=phrase.trim().split(/\\s+/).slice(0,30);
  overlay.className='caption-overlay caption-'+els.position.value+' '+(els.style.value==='boxed'?'caption-boxed':'');
  overlay.style.setProperty('font-size',size+'px','important');
  overlay.style.fontFamily=els.font.value+',sans-serif';
  overlay.style.color=els.color.value;
  overlay.replaceChildren();
  words.forEach((word,i)=>{const span=document.createElement('span');span.textContent=word;span.className='caption-word'+(i===0?' active':'');if(i===0&&els.animation.value==='pop')span.classList.add('pop');overlay.append(span);});
 }
 Object.values(els).forEach(el=>el?.addEventListener('input',update));
 document.querySelector('#caption-cues')?.addEventListener('input',update);
 video?.addEventListener('timeupdate',update);update();
 window.clipstudioUpdateCaptionPreview=update;
}

const GENERATOR_API=String(import.meta.env.VITE_GENERATOR_API_URL||'http://127.0.0.1:8765').trim().replace(/\/+$/,'');
async function generatorHeaders(){const {data,error}=await supabase.auth.getSession();if(error||!data.session?.access_token)throw new Error('Please sign in again');return {Authorization:'Bearer '+data.session.access_token};}
async function refreshQuota(){
 const slot=document.querySelector('#quota-feedback'); if(!slot||!supabase)return;
 try{
  const response=await fetch(GENERATOR_API+'/limits',{headers:await generatorHeaders()});
  if(!response.ok)return;
  const data=await response.json();
  const count=k=>data[k]?.limit===0?mt('unlimited'):`${data[k]?.remaining} ${mt('remaining')} / ${data[k]?.limit}`;
  const queued=Number(data.queue?.shorts_waiting||0)+Number(data.queue?.downloads_waiting||0);
  const qlabel={ar:'طلبات في الانتظار',fr:'demandes en attente',en:'requests waiting',es:'solicitudes en espera'}[state.lang]||'requests waiting';
  slot.textContent=`${mt('quota')} · ${mt('clipQuota')}: ${count('shorts')} · ${mt('mediaQuota')}: ${count('downloads')} · ${mt('reset')} · ${queued} ${qlabel}`;
 }catch(err){slot.textContent=mt('onlineWarning');}
}

// Live queue information returned by Python; no guessed percentage while waiting.
function processingStatus(job){
 if(job.status!=='queued')return job.progress||'Processing…';
 const labels={ar:'طلبك في الانتظار، الترتيب',fr:'Demande en attente, position',
               es:'Solicitud en cola, posición',en:'Waiting in queue, position'};
 return `${labels[state.lang]||labels.en}: ${job.queue_position||'…'}`;
}
const LONG_POLL_LIMIT_MS=72*60*60*1000;

let mediaPreviewController=null;
let mediaPreviewTimer=null;
function mediaDuration(raw){
 const sec=Number(raw);if(!Number.isFinite(sec)||sec<0)return '—';
 const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=Math.floor(sec%60);
 return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`;
}
function publicYoutubeId(raw){
 try{
  const u=new URL(raw);if(u.protocol!=='https:')return '';
  const host=u.hostname.toLowerCase();let id='';
  if(host==='youtu.be')id=u.pathname.split('/')[1]||'';
  else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(host)){
   const path=u.pathname.split('/').filter(Boolean);
   id=path[0]==='watch'?(u.searchParams.get('v')||''):(['shorts','live','embed'].includes(path[0])?(path[1]||''):'');
  }
  return /^[a-zA-Z0-9_-]{11}$/.test(id)?id:'';
 }catch{return '';}
}
let generatorPreviewTimer=null;
let generatorPreviewController=null;
function updateGeneratorLocalIndicator(){
 const notice=document.querySelector('#generator-preview-status');
 if(notice&&state.selectedFile)notice.textContent=gt('local');
}
function initGeneratorSourcePreview(){
 const field=document.querySelector('#project-form input[name="source"]');
 const preview=document.querySelector('#generator-video-preview');
 const notice=document.querySelector('#generator-preview-status');
 if(!field||!preview||!notice)return;
 const show=()=>{
  clearTimeout(generatorPreviewTimer);generatorPreviewController?.abort();
  preview.replaceChildren();preview.hidden=true;notice.textContent='';
  const url=field.value.trim();const videoId=publicYoutubeId(url);
  if(!videoId){if(state.selectedFile)notice.textContent=gt('local');return;}
  const image=document.createElement('img');
  image.src=`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  image.loading='lazy';image.alt=gt('source');
  image.referrerPolicy='no-referrer';
  const details=document.createElement('div');details.className='generator-preview-details';
  const title=document.createElement('strong');title.textContent=gt('loading');
  const duration=document.createElement('small');duration.textContent='YouTube';
  details.append(title,duration);preview.append(image,details);preview.hidden=false;
  if(state.selectedFile)notice.textContent=gt('local');
  generatorPreviewTimer=setTimeout(async()=>{
   const controller=new AbortController();generatorPreviewController=controller;
   try{
    const form=new FormData();form.set('url',url);
    const response=await fetch(GENERATOR_API+'/media/info',{
      method:'POST',headers:await generatorHeaders(),body:form,signal:controller.signal
    });
    if(!response.ok)throw new Error('Metadata not available');
    const data=await response.json();
    if(controller.signal.aborted||field.value.trim()!==url||!preview.isConnected)return;
    if(data.thumbnail&&String(data.thumbnail).startsWith('https://'))image.src=data.thumbnail;
    title.textContent=data.title||'YouTube';
    duration.textContent=`${data.channel||'YouTube'} · ${mediaDuration(data.duration)}`;
   }catch(err){
    if(err.name==='AbortError'||field.value.trim()!==url||!preview.isConnected)return;
    title.textContent='YouTube';
    if(!state.selectedFile)notice.textContent=gt('unavailable');
   }
  },550);
 };
 field.addEventListener('input',show);field.addEventListener('change',show);
 if(field.value.trim())show();else updateGeneratorLocalIndicator();
}

function initMediaPage(){
 const form=document.querySelector('#media-form');if(!form)return;
 const url=form.querySelector('#media-url');
 const activate=platform=>{
  if(!SOCIAL_PLATFORMS.includes(platform))return;
  state.mediaPlatform=platform;
  document.querySelectorAll('[data-platform]').forEach(button=>{
   const selected=button.dataset.platform===platform;
   button.classList.toggle('selected',selected);
   button.setAttribute('aria-pressed',String(selected));
  });
  url.placeholder=SOCIAL_PLACEHOLDERS[platform];
 };
 document.querySelectorAll('[data-platform]').forEach(button=>button.addEventListener('click',()=>{
  const platform=button.dataset.platform;
  const previous=mediaPlatformFromUrl(url.value.trim());
  if(previous&&previous!==platform){url.value='';url.dispatchEvent(new Event('input',{bubbles:true}));const box=document.querySelector('#media-preview');
   if(box){box.replaceChildren();box.hidden=true;}}
  mediaPreviewController?.abort();clearTimeout(mediaPreviewTimer);
  const status=document.querySelector('#media-preview-status');if(status)status.textContent='';
  activate(platform);
 }));
 url.addEventListener('input',()=>{
  const detected=mediaPlatformFromUrl(url.value.trim());if(detected)activate(detected);
  clearTimeout(mediaPreviewTimer);mediaPreviewController?.abort();
  const box=document.querySelector('#media-preview'),notice=document.querySelector('#media-preview-status');
  if(box){box.hidden=true;box.replaceChildren();}if(notice)notice.textContent='';
  if(!url.value.trim())return;
  if(!mediaPlatformFromUrl(url.value.trim())||isPlaylistUrl(url.value.trim()))return;
  const videoId=publicYoutubeId(url.value.trim());
  if(videoId&&box){
   const img=document.createElement('img');img.src=`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;img.alt='YouTube thumbnail';img.loading='lazy';
   const title=document.createElement('strong');title.textContent=mt('previewLoading');
   box.append(img,title);box.hidden=false;
  }
  mediaPreviewTimer=setTimeout(()=>previewMedia(url.value.trim()),650);
 });
 document.querySelector('#media-format')?.addEventListener('change',()=>{
  const audio=['mp3','wav'].includes(document.querySelector('#media-format').value);
  document.querySelector('#media-quality-field').hidden=audio;
  document.querySelector('#media-quality-note').textContent=audio?mt('audio'):mt('fallback');
 });
 form.addEventListener('submit',e=>{if(isPlaylistUrl(url.value.trim())){e.preventDefault();document.querySelector('#playlist-inspector')?.requestSubmit();return;}startMediaDownload(e);});
}
function mountUnifiedDownload(){
 const field=document.querySelector('#media-url'),single=document.querySelector('#cs25-single-options'),panel=document.querySelector('#cs25-playlist'),inspector=document.querySelector('#playlist-inspector'),hidden=document.querySelector('#playlist-url');if(!field||!single||!panel||!inspector||!hidden)return;
 const view=panel.querySelector('#playlist-progress-view');let timer,last='';
 const sync=()=>{clearTimeout(timer);const raw=field.value.trim(),playlist=isPlaylistUrl(raw);panel.hidden=!playlist;single.hidden=playlist;const auto=field.closest("form").querySelector("[data-cs24-auto]");if(auto)auto.hidden=playlist;single.querySelectorAll('input,select,button').forEach(el=>el.disabled=playlist);if(!playlist){hidden.value='';last='';return;}hidden.value=raw;if(raw!==last){last=raw;panel.querySelector('#playlist-results').replaceChildren();panel.querySelector('#playlist-toolbar').hidden=true;panel.querySelector('#playlist-download-batch').disabled=true;timer=setTimeout(()=>{if(inspector.isConnected&&hidden.value===raw)inspector.requestSubmit();},600);}};
 field.addEventListener('input',sync);field.addEventListener('change',sync);
 const lock=()=>{const active=!view.hidden&&!!view.querySelector('[data-playlist-next][hidden]');field.readOnly=active;document.querySelectorAll('[data-platform],.smart-paste[data-url-target="media-url"]').forEach(b=>b.disabled=active);};const watcher=new MutationObserver(lock);watcher.observe(view,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});sync();
}
async function previewMedia(url){
 const box=document.querySelector('#media-preview'),notice=document.querySelector('#media-preview-status');
 if(!box||!notice)return;
 notice.textContent=mt('previewLoading');
 const controller=new AbortController();mediaPreviewController=controller;
 try{
  const form=new FormData();form.set('url',url);
  const response=await fetch(GENERATOR_API+'/media/info',{method:'POST',headers:await generatorHeaders(),body:form,signal:controller.signal});
  const data=await response.json();if(!response.ok)throw new Error(data.detail||mt('previewError'));
  if(controller.signal.aborted||document.querySelector('#media-url')?.value.trim()!==url)return;
  box.replaceChildren();
  if(data.thumbnail){const img=document.createElement('img');img.src=data.thumbnail;img.alt='YouTube thumbnail';img.loading='lazy';box.append(img);}
  const content=document.createElement('div'),name=document.createElement('strong'),details=document.createElement('p');
  name.textContent=data.title||'Video';details.textContent=`${data.platform||''} · ${data.channel||''} · ${mt('duration')}: ${mediaDuration(data.duration)}`;
  content.append(name,details);
  if(data.heights?.length){const res=document.createElement('small');res.textContent=`${mt('available')}: ${data.heights.map(h=>h+'p').join(' · ')}`;content.append(res);}
  box.append(content);box.hidden=false;notice.textContent='';
 }catch(e){if(e.name!=='AbortError')notice.textContent='⚠ '+(e.message||mt('previewError'));}
}
// Only jobs started by this browser tab are tracked. Closing the tab requests
// cancellation; the backend also stops work when polling stops for 90 seconds.
const activeTabJobs=new Map();
let tabClosing=false;
async function cancelActiveJob(jobId){
 const token=activeTabJobs.get(jobId);
 if(!token)return;
 activeTabJobs.delete(jobId);
 try{await fetch(GENERATOR_API+'/jobs/'+encodeURIComponent(jobId)+'/cancel',{
  method:'POST',headers:{Authorization:'Bearer '+token},keepalive:true
 });}catch(e){console.warn('Cancellation request could not be delivered; backend timeout will stop it',e);}
}
function addRetryButton(container,label,handler){
 const button=document.createElement('button');button.type='button';button.className='btn outline';button.style.marginTop='10px';button.textContent=label;
 button.onclick=()=>{button.disabled=true;void handler();};container.append(button);return button;
}
function addCancelButton(container,jobId){
 const button=document.createElement('button');button.type='button';button.className='btn outline';
 button.textContent='✕ Cancel processing';button.style.marginTop='10px';
 button.onclick=async()=>{button.disabled=true;await cancelActiveJob(jobId);container.textContent='Cancelled. The server is releasing resources.';};
 container.after(button);
 return button;
}
window.addEventListener('pagehide',()=>{
 tabClosing=true;
 for(const [jobId,token] of activeTabJobs){
  fetch(GENERATOR_API+'/jobs/'+encodeURIComponent(jobId)+'/cancel',{
   method:'POST',headers:{Authorization:'Bearer '+token},keepalive:true
  }).catch(()=>{});
 }
 activeTabJobs.clear();
});
async function startMediaDownload(event){
 event.preventDefault();
 const form=event.currentTarget,button=form.querySelector('#media-start'),status=document.querySelector('#media-status'),bar=document.querySelector('#media-progress'),result=document.querySelector('#media-result');
 const formdata=new FormData(form);const url=String(formdata.get('url')||'').trim();
 if(!url){status.textContent=mt('enterUrl');return;}
 if(!mediaPlatformFromUrl(url)){status.textContent=mt('unsupported');return;}
 button.disabled=true;result.replaceChildren();bar.hidden=false;bar.value=0;status.textContent=mt('working');
 let startedJobId='',cancelButton=null;
 try{
  const response=await fetch(GENERATOR_API+'/media/download',{method:'POST',headers:await generatorHeaders(),body:formdata});
  const started=await response.json();if(!response.ok)throw new Error(started.detail||'Download unavailable');
  startedJobId=started.job_id;activeTabJobs.set(startedJobId,(await generatorHeaders()).Authorization.slice(7));
  cancelButton=addCancelButton(status,startedJobId);
  let completed=false, waitMs=2000;const deadline=Date.now()+LONG_POLL_LIMIT_MS;
  while(Date.now()<deadline){
   await new Promise(resolve=>setTimeout(resolve,waitMs));
   const poll=await fetch(GENERATOR_API+'/jobs/'+encodeURIComponent(started.job_id),{headers:await generatorHeaders()});
   const job=await poll.json();if(!poll.ok)throw new Error(job.detail||'Cannot check download');
   if(!activeTabJobs.has(started.job_id))throw new Error('Cancelled');
   status.textContent='';waitMs=job.status==='queued'?8000:2000;bar.value=Math.max(0,Math.min(100,Number(job.percent)||0));
   if(job.status==='cancelled')throw new Error('Cancelled');
   if(job.status==='error')throw new Error(job.progress||'Download failed');
   if(job.status==='done'){
    const link=document.createElement('a');link.className='btn primary media-download-link';
    link.textContent='⬇ '+mt('save');link.href=GENERATOR_API+job.url;link.rel='noopener noreferrer';
    link.download=job.filename||'clipstudio.mp4';
    result.replaceChildren(link);
    if(mediaKind(job.filename||'video.'+(formdata.get('format')||'mp4')))addMediaPreview(result,{name:job.filename||'video.'+(formdata.get('format')||'mp4'),label:'Media preview',url:link.href,download:false,auto:true});
    activeTabJobs.delete(started.job_id);cancelButton.remove();
    status.textContent=mt('ready');bar.value=100;completed=true;break;
   }
  }
  if(!completed)throw new Error('Download processing timed out');
 }catch(e){if(startedJobId&&activeTabJobs.has(startedJobId))void cancelActiveJob(startedJobId);cancelButton?.remove();if(e.message==='Cancelled'){status.textContent='Processing cancelled.';}else{status.textContent='⚠ '+(e.message||'Download failed');addRetryButton(status,'Retry download',()=>startMediaDownload({currentTarget:form,preventDefault(){}}));}}
 finally{button.disabled=false;refreshQuota();}
}

// Animate each integer toward a *measured* percentage; never advance ahead of the API.
async function generateEightShorts(){
 const button=document.querySelector('#auto-generate'),status=document.querySelector('#auto-status'),results=document.querySelector('#auto-results');
 const form=document.querySelector('#project-form');const url=String(new FormData(form).get('source')||'').trim();
 const file=state.selectedFile;
 if(!file&&!url){status.textContent='Choose a local file or paste a YouTube URL.';return;}
 const payload=new FormData();if(file)payload.append('file',file);else payload.append('url',url);
 payload.append('seconds',document.querySelector('#auto-seconds').value);payload.append('remove_watermark',String(!!document.querySelector('#remove-watermark')?.checked));
 payload.append('layout',document.querySelector('input[name=video-layout]:checked')?.value||'auto');
 for(const id of ['font','size','color','position','style','animation']){const el=document.querySelector('#caption-'+id);if(el)payload.append('caption_'+id,el.value);}
 button.disabled=true;results.replaceChildren();status.textContent='';
 let overall=0;const meter=makeProgress(status);meter.update({stage:'Submitting generation request'});let startedJobId='',cancelButton=null;
 try{
  const response=await fetch(GENERATOR_API+'/generate',{method:'POST',headers:await generatorHeaders(),body:payload});
  const started=await response.json();if(!response.ok)throw new Error(started.detail||'Generation failed');
  startedJobId=started.job_id;activeTabJobs.set(startedJobId,(await generatorHeaders()).Authorization.slice(7));
  cancelButton=addCancelButton(status,startedJobId);
  let done=false,waitMs=1000;const deadline=Date.now()+LONG_POLL_LIMIT_MS;
  while(Date.now()<deadline){
   await new Promise(resolve=>setTimeout(resolve,waitMs));
   const poll=await fetch(GENERATOR_API+'/jobs/'+encodeURIComponent(started.job_id),{headers:await generatorHeaders()});
   if(!poll.ok)throw new Error('Cannot check generator status');
   const job=await poll.json();if(!activeTabJobs.has(started.job_id))throw new Error('Cancelled');status.textContent='';
   waitMs=job.status==='queued'?3000:1000;
   const progress=shortsProgress(job,overall);if(progress!==undefined)overall=progress;const stage=job.status==='done'?'Preparing results':job.status==='queued'?processingStatus(job):({download:'Downloading source',transcription:'Transcribing speech',selection:'Selecting clips',render:'Rendering clips'}[job.stage]||'Analyzing source');meter.update({percent:progress,stage,basis:'Overall generation progress',state:job.status==='done'?'processing':job.status});
   if(job.status==='cancelled')throw new Error('Cancelled');
   if(job.status==='error')throw new Error(job.progress||'Generation failed');
   if(job.status==='done'){
    const completedResults=document.createDocumentFragment();
    for(let i=0;i<job.clips.length;i++){
     const clip=job.clips[i],wrapper=document.createElement('div');
     const title=document.createElement('strong');title.textContent='Short '+(i+1)+' · '+clip.duration+'s · Speech score: '+(clip.speech_score??'—')+'/100';
     const fileResponse=await fetch(GENERATOR_API+clip.url,{headers:await generatorHeaders()});
     if(!fileResponse.ok)throw new Error('Could not download Short '+(i+1));
     const blobUrl=URL.createObjectURL(await fileResponse.blob());
     const video=document.createElement('video');video.controls=true;video.preload='metadata';video.playsInline=true;video.src=blobUrl;
     video.style.cssText='display:block;max-height:360px;width:100%;background:#000';
     const link=document.createElement('a');link.href=blobUrl;link.download='clipstudio-short-'+(i+1)+'.mp4';
     link.textContent='Download MP4';link.target='_blank';
     const edit=document.createElement('button');edit.type='button';edit.className='btn primary';edit.textContent='✂ Edit in Video Editor';
     edit.onclick=async()=>{
      edit.disabled=true;edit.textContent='Opening editor…';
      try{
       const response=await fetch(GENERATOR_API+'/files/'+encodeURIComponent(started.job_id)+'/clip'+(i+1)+'.clean.mp4',{headers:await generatorHeaders()});
       if(!response.ok)throw new Error('Editable clean Short is unavailable. Regenerate with V16 backend.');
       const cleanBlob=await response.blob();
       const file=new File([cleanBlob],'short-'+(i+1)+'.mp4',{type:'video/mp4'});
       state.generatedShort={file,cues:(clip.cues||[]).map(c=>({...c})),title:'Short '+(i+1)};
       state.selectedFile=file;state.editing=null;setPage('editor');
      }catch(err){status.textContent='⚠ '+(err.message||'Cannot open editor');edit.disabled=false;edit.textContent='✂ Edit in Video Editor';}
     };
     wrapper.append(title,video,link,edit);completedResults.append(wrapper);
    }
    const zipButton=document.createElement('button');zipButton.type='button';zipButton.className='btn primary';zipButton.textContent='⬇ Download all 8 Shorts (ZIP)';zipButton.onclick=async()=>{zipButton.disabled=true;try{const r=await fetch(GENERATOR_API+'/files/'+encodeURIComponent(started.job_id)+'/all.zip',{headers:await generatorHeaders()});if(!r.ok)throw new Error('ZIP unavailable');const u=URL.createObjectURL(await r.blob());const a=document.createElement('a');a.href=u;a.download='clipstudio-shorts.zip';a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);}catch(e){status.textContent=safeError(e);}finally{zipButton.disabled=false;}};completedResults.prepend(zipButton);
    activeTabJobs.delete(started.job_id);cancelButton.remove();
    status.textContent='';meter.update({percent:100,stage:'Shorts ready',state:'done'});results.replaceChildren(completedResults);done=true;break;
   }
  }
  if(!done)throw new Error('Timed out waiting for generator');
 }catch(err){if(startedJobId&&activeTabJobs.has(startedJobId))void cancelActiveJob(startedJobId);cancelButton?.remove();if(err.message==='Cancelled'){status.textContent='Processing cancelled.';meter.update({stage:'Cancelled',state:'cancelled'});}else{status.textContent='Error: '+err.message;meter.update({stage:err.message,state:'error'});addRetryButton(status,'Retry Shorts generation',()=>generateEightShorts());}}
 finally{button.disabled=false;refreshQuota();}
}

async function exportClip(){const f=document.querySelector('#project-form');const file=state.selectedFile;if(!file)return flash('Choose a local video file first. YouTube URLs cannot be downloaded by this version.',true);const fd=new FormData(f),start=Number(fd.get('start')),end=Number(fd.get('end'));if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||start<0)return flash('Invalid time range.',true);const status=document.querySelector('#export-status');const button=document.querySelector('#export-video');button.disabled=true;const meter=makeProgress(status);meter.update({percent:0,stage:'Preparing export',basis:'work milestones'});status.textContent=t('working');try{const cleanExport=!!document.querySelector('#remove-watermark')?.checked;if(cleanExport){const entitlement=await fetch(GENERATOR_API+'/pro/watermark-access',{headers:await generatorHeaders(),cache:'no-store'});if(!entitlement.ok)throw Error('Active Pro membership required.');}const {FFmpeg,fetchFile,toBlobURL}=await loadFFmpegTools();if(!ffmpegInstance){ffmpegInstance=new FFmpeg();ffmpegInstance.on('log',({message})=>{if(status&&message.includes('time='))status.textContent=message.slice(-110);});const base='https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd';await ffmpegInstance.load({coreURL:await toBlobURL(`${base}/ffmpeg-core.js`,'text/javascript'),wasmURL:await toBlobURL(`${base}/ffmpeg-core.wasm`,'application/wasm')});}const input='input_'+Date.now()+'.'+(file.name.split('.').pop()||'mp4').replace(/[^a-z0-9]/gi,'');const output='clip_'+Date.now()+'.mp4';await ffmpegInstance.writeFile(input,await fetchFile(file));const v12=id=>document.querySelector('#v12-'+id)?.value;
const speed=Number(v12('speed')||1),crop=v12('crop')||'fill';
const [w,h]=crop==='square'?[720,720]:crop==='landscape'?[1280,720]:[720,1280];
const vf=[crop==='fit'?`scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2`:`scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`,`eq=brightness=${Number(v12('brightness')||0)}:contrast=${Number(v12('contrast')||1)}:saturation=${Number(v12('saturation')||1)}`,`setpts=PTS/${speed}`];
const duration=((state.v15Segments?.length?state.v15Segments.reduce((sum,x)=>sum+x.end-x.start,0):end-start))/speed,fi=Math.min(5,Math.max(0,Number(v12('fade-in')||0))),fo=Math.min(5,Math.max(0,Number(v12('fade-out')||0)));
if(fi)vf.push(`fade=t=in:st=0:d=${Math.min(fi,duration/2)}`);
if(fo)vf.push(`fade=t=out:st=${Math.max(0,duration-Math.min(fo,duration/2))}:d=${Math.min(fo,duration/2)}`);
const af=[`atempo=${speed}`,`volume=${Math.max(0,Math.min(2,Number(v12('volume')||100)/100))}`];
if(fi)af.push(`afade=t=in:st=0:d=${Math.min(fi,duration/2)}`);
if(fo)af.push(`afade=t=out:st=${Math.max(0,duration-Math.min(fo,duration/2))}:d=${Math.min(fo,duration/2)}`);
const selected=(state.v15Segments||[]).filter(seg=>seg.end>seg.start+0.05);
let ffArgs;
if(selected.length){
 const filters=[],segments=[];
 for(let i=0;i<selected.length;i++){
  const seg=selected[i];
  filters.push(`[0:v]trim=start=${seg.start}:end=${seg.end},setpts=PTS-STARTPTS,${vf.join(',')}[v${i}]`);
  filters.push(`[0:a]atrim=start=${seg.start}:end=${seg.end},asetpts=PTS-STARTPTS,${af.join(',')}[a${i}]`);
  segments.push(`[v${i}][a${i}]`);
 }
 filters.push(`${segments.join('')}concat=n=${selected.length}:v=1:a=1[vout][aout]`);
 ffArgs=['-i',input,'-filter_complex',filters.join(';'),'-map','[vout]','-map','[aout]','-r','25','-c:v','libx264','-preset','ultrafast','-crf','28','-c:a','aac','-b:a','128k','-movflags','+faststart',output];
}else{ffArgs=['-ss',String(start),'-i',input,'-t',String(end-start),'-vf',vf.join(','),'-af',af.join(','),'-r','25','-c:v','libx264','-preset','ultrafast','-crf','28','-c:a','aac','-b:a','128k','-movflags','+faststart',output];}
meter.update({percent:25,stage:'Rendering video',basis:'work milestones'});const code=await ffmpegInstance.exec(ffArgs);if(code!==0)throw new Error('Video export failed. Try a shorter clip or another browser.');
meter.update({percent:65,stage:'Preparing watermark',basis:'work milestones'});
// Free-plan watermark: baked into the downloaded MP4, not merely displayed in the UI.
let finalOutput=output;if(!cleanExport){const wmFile='watermark_'+Date.now()+'.png',wmOutput='watermarked_'+Date.now()+'.mp4';await ffmpegInstance.writeFile(wmFile,await fetchFile('/watermark-v24.png'));const bw=Math.round(w*.26),bh=Math.round(bw/4),m=Math.round(Math.min(w,h)*.025);const graph=`[1:v]scale=${bw}:${bh},format=rgba[mark];[0:v][mark]overlay=x=W-w-${m}:y=${m}[v]`;meter.update({percent:75,stage:'Applying watermark',basis:'work milestones'});const wmCode=await ffmpegInstance.exec(['-i',output,'-i',wmFile,'-filter_complex',graph,'-map','[v]','-map','0:a?','-c:v','libx264','-preset','ultrafast','-crf','28','-c:a','copy','-movflags','+faststart',wmOutput]);await ffmpegInstance.deleteFile(wmFile);if(wmCode!==0)throw Error('Could not apply ClipStudio watermark');finalOutput=wmOutput;}meter.update({percent:90,stage:'Saving export',basis:'work milestones'});const bytes=await ffmpegInstance.readFile(finalOutput);if(finalOutput!==output)await ffmpegInstance.deleteFile(finalOutput);const blob=new Blob([bytes],{type:'video/mp4'});const exportName=(String(fd.get('title')||'clip').replace(/[^\w-]/g,'_')||'clip')+'.mp4';let result=document.querySelector('#editor-export-result');if(!result){result=document.createElement('div');result.id='editor-export-result';status.after(result);}if(status.isConnected)addMediaPreview(result,{name:exportName,label:'Exported video',load:()=>blob,replace:true,auto:true});await ffmpegInstance.deleteFile(input);await ffmpegInstance.deleteFile(output);if(state.editing){const {error}=await supabase.from('projects').update({status:'exported',updated_at:new Date().toISOString()}).eq('id',state.editing);if(!error)await logActivity('clip_exported',state.editing,exportName);}await loadData();status.textContent='✓ Video ready to preview or download';meter.update({percent:100,stage:'Export complete',state:'done'});}catch(err){console.error(err);status.textContent=safeError(err);meter.update({stage:'Export failed',state:'error'});}finally{button.disabled=false;}}
render();
if(supabase){supabase.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'){state.user=null;state.authMode='update';navigate('auth',{replace:true});return;}if(event==='SIGNED_OUT'){void clearOpenCutSession();state.user=null;state.projects=[];state.activity=[];state.profile=null;navigate('welcome',{replace:true});return;}if(session?.user&&session.user.id!==state.user?.id){setTimeout(()=>signedIn(session.user),0);}});supabase.auth.getSession().then(({data,error})=>{if(error)return flash(safeError(error),true);if(data.session?.user&&state.authMode!=='update')signedIn(data.session.user);}).catch(err=>flash(safeError(err),true));}

let playlistItems=[];let playlistSelected=new Set();let playlistTitle='Playlist';let playlistInspectedUrl='';
const PLAYLIST_BATCH_MAX=100;
const playlistHistoryKey=()=>`clipstudio.playlist.processed.v1:${state.user?.id||'guest'}`;
function playlistHistory(){try{return JSON.parse(localStorage.getItem(playlistHistoryKey())||'{}')||{};}catch{return {};}}
function playlistKey(){try{return new URL(document.querySelector('#playlist-url').value).searchParams.get('list')||'';}catch{return '';}}
function playlistCompleted(){const key=playlistKey();const format=document.querySelector('#playlist-format')?.value||'mp4';const quality=format==='mp3'?'audio':document.querySelector('#playlist-quality')?.value||'720';return new Set(playlistHistory()[key+'|'+format+'|'+quality]||[]);}
function rememberPlaylistCompleted(key,format,quality,ids){try{const h=playlistHistory(),k=key+'|'+format+'|'+(format==='mp3'?'audio':quality);h[k]=[...new Set([...(h[k]||[]),...ids])];localStorage.setItem(playlistHistoryKey(),JSON.stringify(h));}catch(e){console.warn('Could not store playlist history',e);}}
function nextPlaylistSelection(){const done=playlistCompleted();return new Set(playlistItems.filter(x=>!done.has(x.id)).slice(0,PLAYLIST_BATCH_MAX).map(x=>x.id));}

function initSmartPaste(){
 document.querySelectorAll('.smart-paste').forEach(button=>{
  const field=document.getElementById(button.dataset.urlTarget);if(!field)return;
  const update=()=>{const filled=!!field.value.trim();button.textContent=filled?'Clear':'Paste';button.setAttribute('aria-label',filled?'Clear URL':'Paste URL');};
  field.addEventListener('input',update);field.addEventListener('change',update);
  button.addEventListener('click',async()=>{if(field.value.trim()){field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();return;}
   try{const text=await navigator.clipboard.readText();if(text){field.value=text.trim();field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));}}catch(err){field.focus();flash('Clipboard access blocked. Tap the field and use Paste.',true);}update();});update();
 });
}
function renderPlaylist(title){
 const box=document.querySelector('#playlist-results'),toolbar=document.querySelector('#playlist-toolbar'),all=document.querySelector('#playlist-select-all'),count=document.querySelector('#playlist-count'),batch=document.querySelector('#playlist-download-batch');if(!box)return;
 box.replaceChildren();toolbar.hidden=false;
 playlistTitle=title;const completed=playlistCompleted();const heading=document.createElement('h3');heading.textContent=`${title} · ${playlistItems.length} videos`;box.append(heading);const note=document.createElement('p');note.textContent=`${playlistItems.filter(x=>completed.has(x.id)).length} previously processed · Maximum 100 per batch. Remaining videos can be selected in your next batch.`;box.append(note);
 const update=()=>{count.textContent=`${playlistSelected.size} / 100 selected · ${playlistItems.length} total`;all.checked=playlistSelected.size>0&&playlistSelected.size===Math.min(100,playlistItems.filter(x=>!completed.has(x.id)).length);all.indeterminate=playlistSelected.size>0&&!all.checked;batch.disabled=playlistSelected.size===0;};
 all.onchange=()=>{playlistSelected=all.checked?nextPlaylistSelection():new Set();box.querySelectorAll('input[data-video-id]').forEach(input=>input.checked=playlistSelected.has(input.dataset.videoId));update();};
 const list=document.createElement('div');list.className='playlist-grid';box.append(list);
 let offset=0;const pageSize=60;
 const more=document.createElement('button');more.type='button';more.className='btn outline';more.textContent='Show more videos';
 function appendPage(){for(const item of playlistItems.slice(offset,offset+pageSize)){
  const row=document.createElement('label');row.className='playlist-video';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.dataset.videoId=item.id;checkbox.checked=playlistSelected.has(item.id);checkbox.onchange=()=>{if(checkbox.checked){if(playlistSelected.size>=PLAYLIST_BATCH_MAX){checkbox.checked=false;flash("Select up to 100 videos per batch.",true);return;}playlistSelected.add(item.id);}else playlistSelected.delete(item.id);update();};
  const img=document.createElement('img');img.src=item.thumbnail||`https://i.ytimg.com/vi/${encodeURIComponent(item.id)}/mqdefault.jpg`;img.alt='';img.loading='lazy';
  const content=document.createElement('span');const name=document.createElement('strong');name.textContent=item.title+(completed.has(item.id)?' · Previously processed':'');const a=document.createElement('a');a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open on YouTube';a.onclick=e=>e.stopPropagation();content.append(name,a);row.append(checkbox,img,content);list.append(row);
 }offset=Math.min(offset+pageSize,playlistItems.length);more.hidden=offset>=playlistItems.length;more.textContent=`Show more (${playlistItems.length-offset} remaining)`;}
 more.onclick=appendPage;appendPage();box.append(more);update();
}
function initV10Tools(){
 const form=document.querySelector('#playlist-inspector'),jobsButton=document.querySelector('#refresh-my-jobs');
 if(form)form.onsubmit=async(e)=>{e.preventDefault();const box=document.querySelector('#playlist-results'),toolbar=document.querySelector('#playlist-toolbar'),batch=document.querySelector('#playlist-download-batch');box.textContent='Loading playlist videos…';toolbar.hidden=true;batch.disabled=true;playlistItems=[];playlistSelected.clear();playlistInspectedUrl='';try{const body=new FormData();const inspectedUrl=document.querySelector('#playlist-url').value.trim();body.set('url',inspectedUrl);const r=await fetch(GENERATOR_API+'/media/playlist',{method:'POST',headers:await generatorHeaders(),body});const data=await r.json();if(!r.ok)throw new Error(data.detail||'Playlist unavailable');if(document.querySelector('#playlist-url')?.value.trim()!==inspectedUrl)return;playlistInspectedUrl=inspectedUrl;playlistItems=data.entries||[];playlistItems=[...new Map(playlistItems.map(x=>[x.id,x])).values()];playlistSelected=nextPlaylistSelection();renderPlaylist(data.title||'Playlist');}catch(err){if(box.isConnected)box.textContent=safeError(err);}};

 for(const id of ['playlist-format','playlist-quality'])document.querySelector('#'+id)?.addEventListener('change',()=>{if(playlistItems.length){playlistSelected=nextPlaylistSelection();renderPlaylist(playlistTitle);}});
 if(jobsButton)jobsButton.onclick=async()=>{const box=document.querySelector('#my-jobs-results');box.textContent='Loading…';try{const r=await fetch(GENERATOR_API+'/my/jobs',{headers:await generatorHeaders()});const data=await r.json();if(!r.ok)throw new Error(data.detail||'Jobs unavailable');box.replaceChildren();for(const item of data.jobs){const p=document.createElement('p');p.textContent=item.kind+' · '+item.status+' · '+(item.progress||'');box.append(p);}if(!data.jobs.length)box.textContent='No jobs on this server session.';}catch(err){box.textContent=safeError(err);}};
}

// Save completed playlist files directly to a user-approved local directory.
function playlistSafeName(value,fallback='Playlist'){
 const name=String(value||'').replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').trim().replace(/[. ]+$/g,'').slice(0,120).replace(/[. ]+$/g,'');
 return !name||/^(con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/i.test(name)?fallback:name;
}
async function playlistNewFile(dir,base,ext){
 for(let i=1;i<=10000;i++){
  const name=base+(i===1?'':` (${i})`)+'.'+ext;
  try{await dir.getFileHandle(name);}catch(e){if(e.name==='NotFoundError')return dir.getFileHandle(name,{create:true});if(e.name!=='TypeMismatchError')throw e;}
 }
 throw new Error('Too many files with the same name. Choose another directory.');
}
function mountPlaylistFolderSave(view,items,title,format,owner){
 const ready=items.filter(x=>x.status==='done'&&x.url&&x.job_id);
 if(!ready.length)return;
 const panel=view.querySelector('[data-playlist-folder-panel]'),save=panel.querySelector('[data-playlist-folder-save]'),all=panel.querySelector('[data-playlist-folder-all]'),note=panel.querySelector('[data-playlist-folder-status]'),count=panel.querySelector('[data-playlist-folder-count]'),next=view.querySelector('[data-playlist-next]');
 const selected=new Set(ready.map(x=>x.job_id));const saved=new Set();let busy=false;
 const supported=typeof window.showDirectoryPicker==='function'&&window.isSecureContext;
 const boxes=[];
 for(const x of ready){const row=[...view.querySelectorAll('[data-folder-job]')].find(el=>el.dataset.folderJob===x.job_id);if(!row)continue;const cb=document.createElement('input');cb.type='checkbox';cb.checked=true;cb.setAttribute('aria-label','Select '+(x.title||'video'));cb.className='playlist-folder-checkbox';cb.onchange=()=>{if(cb.checked)selected.add(x.job_id);else selected.delete(x.job_id);update();};row.prepend(cb);boxes.push([cb,x.job_id]);}
 function update(){count.textContent=`${selected.size} selected · ${saved.size} saved`;all.checked=selected.size===ready.length;all.indeterminate=selected.size>0&&!all.checked;save.disabled=busy||!supported||!selected.size;all.disabled=busy;for(const [cb] of boxes)cb.disabled=busy;}
 all.onchange=()=>{selected.clear();if(all.checked)for(const x of ready)selected.add(x.job_id);for(const [cb,id] of boxes)cb.checked=selected.has(id);update();};
 panel.hidden=false;note.textContent=supported?'Choose a destination folder. ClipStudio creates a subfolder named after your playlist.':'Folder saving is not supported by this browser. Use Chrome or Edge on a computer, or the individual Download links below.';update();
 save.onclick=async()=>{
  if(busy||!supported||!selected.size)return;
  busy=true;next.disabled=true;update();const chosen=ready.filter(x=>selected.has(x.job_id));let ok=0;const errors=[];
  try{
   const root=await window.showDirectoryPicker({mode:'readwrite',id:'clipstudio-playlists'});
   const dir=await root.getDirectoryHandle(playlistSafeName(title),{create:true});
   for(const x of chosen){
    if(!view.isConnected||state.user?.id!==owner)throw new Error('Page or account changed. Saving stopped.');
    note.textContent=`Saving ${ok+errors.length+1} / ${chosen.length}: ${x.title||'Video'}`;
    let handle,writer;
    try{
     const response=await fetch(GENERATOR_API+x.url,{cache:'no-store'});
     if(!response.ok)throw new Error(`File unavailable (${response.status})`);
     if(!response.body)throw new Error('Streaming unavailable in this browser');
     if(!/^(video\/|audio\/|application\/octet-stream)/i.test(response.headers.get('content-type')||'')){await response.body.cancel();throw new Error('Unexpected file type');}
     const ext=format==='mp3'?'mp3':'mp4';
     try{handle=await playlistNewFile(dir,playlistSafeName(x.title,'Video'),ext);writer=await handle.createWritable();}catch(e){await response.body.cancel().catch(()=>{});throw e;}
     await response.body.pipeTo(writer);writer=null;
     saved.add(x.job_id);selected.delete(x.job_id);ok++;
    }catch(e){if(writer)await writer.abort().catch(()=>{});if(handle)await dir.removeEntry(handle.name).catch(()=>{});errors.push(`${x.title||'Video'}: ${e.message||'Save failed'}`);}
    for(const [cb,id] of boxes)cb.checked=selected.has(id);update();
   }
   note.textContent=`${ok} / ${chosen.length} saved in “${dir.name}”.`+(errors.length?` ${errors.length} failed; retry selected files. ${errors[0]}`:' All selected files saved.');
  }catch(e){note.textContent=e.name==='AbortError'?'Folder selection cancelled. No new save started.':`${ok} files saved. ${e.message||'Folder unavailable'}`;}
  finally{busy=false;next.disabled=false;update();}
 };
}
// V11: bounded playlist batch and server-verified administrator overview.
function initV11Tools(){
 const batch=document.querySelector('#playlist-download-batch');
 if(batch)batch.onclick=async()=>{
  const status=document.querySelector('#playlist-download-status'),selection=document.querySelector('#playlist-selection'),view=document.querySelector('#playlist-progress-view');
  const ids=[...playlistSelected].slice(0,PLAYLIST_BATCH_MAX);if(!ids.length)return;
  const url=document.querySelector('#playlist-url').value.trim(),key=playlistKey(),format=document.querySelector('#playlist-format').value,quality=document.querySelector('#playlist-quality').value;
  const owner=state.user?.id;
  if(url!==playlistInspectedUrl){status.textContent='Show playlist videos again after changing the URL.';return;}
  batch.disabled=true;selection.hidden=true;view.hidden=false;
  view.innerHTML=`<div class="playlist-progress-heading"><h2>Playlist download</h2><p class="playlist-live-status">Submitting ${ids.length} videos…</p></div><div class="playlist-stats"><div><small>Selected</small><strong>${ids.length}</strong></div><div><small>Completed</small><strong data-count="done">0</strong></div><div><small>Waiting / active</small><strong data-count="waiting">${ids.length}</strong></div><div><small>Failed / cancelled</small><strong data-count="failed">0</strong></div></div><progress max="100" value="0" class="playlist-progress-bar"></progress><p class="playlist-progress-label">0%</p><p class="playlist-next-note">Keep this page open while processing. Save completed files to a folder or individually.</p><div class="playlist-progress-actions"><button type="button" class="btn outline" data-playlist-cancel disabled>Cancel batch</button><button type="button" class="btn primary" data-playlist-next hidden>Select remaining videos</button></div><section data-playlist-folder-panel class="playlist-folder-panel" hidden><div class="playlist-folder-controls"><label class="playlist-folder-select"><input type="checkbox" data-playlist-folder-all> Select all completed</label><span data-playlist-folder-count></span><button type="button" class="btn primary" data-playlist-folder-save>📁 Download selected to folder</button></div><p data-playlist-folder-status role="status"></p></section><div class="playlist-job-list"></div>`;
  const live=view.querySelector('.playlist-live-status'),cancel=view.querySelector('[data-playlist-cancel]'),next=view.querySelector('[data-playlist-next]'),list=view.querySelector('.playlist-job-list');
  let batchId=null,finished=false,requestedCancel=false;
  next.onclick=()=>{view.hidden=true;selection.hidden=false;playlistSelected=nextPlaylistSelection();renderPlaylist(playlistTitle);status.textContent=playlistSelected.size?'Select videos not processed in previous batches.':'All available videos have been processed for this format. You can select them again manually.';};
  cancel.onclick=async()=>{if(!batchId)return;cancel.disabled=true;try{const r=await fetch(GENERATOR_API+'/media/playlist/batches/'+encodeURIComponent(batchId)+'/cancel',{method:'POST',headers:await generatorHeaders()});if(!r.ok)throw new Error('Cancellation failed');requestedCancel=true;live.textContent='Cancelling remaining videos…';}catch(e){live.textContent=safeError(e);cancel.disabled=false;}};
  const onHide=()=>{if(batchId&&!finished&&state.user?.id===owner)generatorHeaders().then(headers=>fetch(GENERATOR_API+'/media/playlist/batches/'+encodeURIComponent(batchId)+'/cancel',{method:'POST',headers,keepalive:true})).catch(()=>{});};
  window.addEventListener('pagehide',onHide);
  try{
    const fd=new FormData();fd.set('url',url);fd.set('quality',quality);fd.set('format',format);fd.set('rights_confirmed','true');fd.set('video_ids',JSON.stringify(ids));
    const r=await fetch(GENERATOR_API+'/media/playlist/download',{method:'POST',headers:await generatorHeaders(),body:fd});const data=await r.json();if(!r.ok)throw new Error(data.detail||'Download queue failed');batchId=data.batch_id;if(!batchId)throw new Error('Update the backend to the new playlist version.');cancel.disabled=false;
    let consecutiveErrors=0;
    while(view.isConnected&&state.user?.id===owner&&!tabClosing){
      let data;
      try{const poll=await fetch(GENERATOR_API+'/media/playlist/batches/'+encodeURIComponent(batchId),{headers:await generatorHeaders()});data=await poll.json();if(!poll.ok)throw new Error(data.detail||'Status unavailable');consecutiveErrors=0;}catch(e){if(++consecutiveErrors>=10)throw e;live.textContent='Connection interrupted. Retrying…';await new Promise(r=>setTimeout(r,3000));continue;}
      const items=data.items||[],failures=data.failures||[],done=items.filter(x=>x.status==='done'),failed=items.filter(x=>['error','cancelled'].includes(x.status)).length+failures.length,waiting=ids.length-done.length-failed;next.textContent=failed?'Retry failed / select remaining':'Select remaining videos';
      rememberPlaylistCompleted(key,format,quality,done.map(x=>x.video_id).filter(Boolean));
      view.querySelector('[data-count="done"]').textContent=done.length;view.querySelector('[data-count="waiting"]').textContent=Math.max(0,waiting);view.querySelector('[data-count="failed"]').textContent=failed;
      const pct=Math.min(100,Math.round((done.length+failed+items.filter(x=>!['done','error','cancelled','playlist_waiting','queued'].includes(x.status)).reduce((n,x)=>n+(Number(x.percent)||0)/100,0))*100/ids.length));view.querySelector('progress').value=pct;view.querySelector('.playlist-progress-label').textContent=`${done.length+failed} / ${ids.length} processed · ${pct}%`;
      live.textContent=requestedCancel?'Cancelling remaining videos…':waiting>0?'Processing one video at a time…':'Batch finished';
      list.replaceChildren();
      for(const x of [...items,...failures.map(x=>({...x,status:'error',progress:x.reason}))]){const row=document.createElement('div');row.className='playlist-job-row';const details=document.createElement('div');const title=document.createElement('strong');title.textContent=x.title||'Unavailable video';const desc=document.createElement('small');desc.textContent=x.status==='playlist_waiting'?'Waiting':x.status==='done'?'Completed':(x.progress||x.status);details.append(title,desc);row.append(details);if(x.status==='done'&&x.url){row.dataset.folderJob=x.job_id;const link=document.createElement('a');link.className='btn outline';link.href=GENERATOR_API+x.url;link.download=x.filename||'video.'+format;link.textContent='Download';link.rel='noopener noreferrer';row.append(link);}else{const tag=document.createElement('span');tag.className='playlist-job-state '+(x.status==='error'?'failed':'');tag.textContent=['error','cancelled'].includes(x.status)?x.status:x.status==='playlist_waiting'||x.status==='queued'?'Waiting':'Processing…';row.append(tag);}list.append(row);}
      if(waiting<=0){finished=true;cancel.hidden=true;next.hidden=false;mountPlaylistFolderSave(view,done,data.title||playlistTitle,format,owner);for(const item of done){if(!item.url)continue;const row=[...list.querySelectorAll('[data-folder-job]')].find(r=>r.dataset.folderJob===item.job_id);if(row){const detail=row.querySelector('div');if(detail)addMediaPreview(detail,{name:item.filename||'media.'+format,label:'Preview',url:GENERATOR_API+item.url,download:false});}}const completed=playlistHistory()[key+'|'+format+'|'+(format==='mp3'?'audio':quality)]||[];const left=playlistItems.filter(x=>!completed.includes(x.id)).length;view.querySelector('.playlist-next-note').textContent=left?`${left} videos remain unprocessed. Choose “Select remaining videos” for your next batch (up to 100). Save the completed files first.`:'All available videos have been processed. Save completed files using the links.';break;}
      await new Promise(r=>setTimeout(r,2500));
    }
  }catch(err){live.textContent=safeError(err);next.textContent='Retry failed / select remaining';if(batchId&&!finished){try{await fetch(GENERATOR_API+'/media/playlist/batches/'+encodeURIComponent(batchId)+'/cancel',{method:'POST',headers:await generatorHeaders()});}catch{}}next.hidden=false;cancel.hidden=true;}
  finally{window.removeEventListener('pagehide',onHide);if(!finished&&batchId&&!view.isConnected){try{await fetch(GENERATOR_API+'/media/playlist/batches/'+encodeURIComponent(batchId)+'/cancel',{method:'POST',headers:await generatorHeaders()});}catch{}}batch.disabled=false;}
 };
 const admin=document.querySelector('#admin-overview');
 if(admin)admin.onclick=async()=>{
  const box=document.querySelector('#admin-results');box.textContent='Loading…';
  try{const r=await fetch(GENERATOR_API+'/admin/overview',{headers:await generatorHeaders()});
   const data=await r.json();if(!r.ok)throw new Error(data.detail||'Not authorized');
   box.textContent='Jobs: '+JSON.stringify(data.jobs)+' · Active users: '+data.active_users+' · Waiting Shorts: '+data.waiting_shorts;
  }catch(err){box.textContent=safeError(err);}
 };
}

function initV12Editor(){const video=document.querySelector('#video-preview'),form=document.querySelector('#project-form');if(!video||!form)return;for(const id of ['brightness','contrast','saturation'])document.querySelector('#v12-'+id)?.addEventListener('input',()=>{const n=x=>Number(document.querySelector('#v12-'+x)?.value||0);video.style.filter=`brightness(${1+n('brightness')}) contrast(${n('contrast')}) saturate(${n('saturation')})`;});document.querySelector('#v12-mark-start')?.addEventListener('click',()=>{form.elements.start.value=video.currentTime.toFixed(1)});document.querySelector('#v12-mark-end')?.addEventListener('click',()=>{form.elements.end.value=video.currentTime.toFixed(1)});document.querySelector('#v12-reset')?.addEventListener('click',()=>{for(const [id,val] of Object.entries({speed:'1',crop:'fill',brightness:'0',contrast:'1',saturation:'1',volume:'100','fade-in':'0','fade-out':'0'})){const el=document.querySelector('#v12-'+id);if(el){el.value=val;el.dispatchEvent(new Event('input'))}}});}


function initV13Captions(){
 const size=document.querySelector('#caption-size'),range=document.querySelector('#caption-size-range');
 if(!size)return;
 const presets={
  viral:{font:'Arial Black',color:'#ffe34d',size:70,style:'clean',position:'bottom',animation:'pop'},
  minimal:{font:'Arial',color:'#ffffff',size:44,style:'clean',position:'bottom',animation:'none'},
  box:{font:'Impact',color:'#ffffff',size:58,style:'boxed',position:'center',animation:'pop'},
  cinema:{font:'Georgia',color:'#ffd78c',size:52,style:'clean',position:'bottom',animation:'none'}
 };
 function updateSize(v){const value=Math.max(18,Math.min(400,Number(v)||40));size.value=value;range.value=value;window.clipstudioUpdateCaptionPreview?.();}
 size.addEventListener('input',()=>updateSize(size.value));range.addEventListener('input',()=>updateSize(range.value));
 document.querySelectorAll('[data-caption-template]').forEach(button=>button.onclick=()=>{
  document.querySelectorAll('[data-caption-template]').forEach(b=>b.classList.toggle('active',b===button));
  for(const [key,value] of Object.entries(presets[button.dataset.captionTemplate])){
   const input=document.querySelector('#caption-'+key);if(input){input.value=value;input.dispatchEvent(new Event('input'));}
  }
  updateSize(presets[button.dataset.captionTemplate].size);
 });
 async function runCaption(mode){
  const file=state.selectedFile,box=document.querySelector('#caption-status');
  if(!file){box.textContent='Upload a video file in Video Editor first.';return;}
  const button=document.querySelector(mode==='transcribe'?'#auto-caption-run':'#caption-burn-export');
  button.disabled=true;box.textContent=mode==='transcribe'?'Transcribing audio…':'Rendering captions…';
  try{
   const body=new FormData();body.set('file',file);
   if(mode==='render'){
    const cues=parseCaptionCues();if(!cues.length)throw new Error('Generate captions or enter timed caption lines first.');
    body.set('cues',JSON.stringify(cues));body.set('remove_watermark',String(!!document.querySelector('#remove-watermark')?.checked));
    for(const id of ['size','font','color','position','style'])body.set(id,document.querySelector('#caption-'+id).value);
    const r=await fetch(GENERATOR_API+'/captions/render',{method:'POST',headers:await generatorHeaders(),body});
    if(!r.ok){let msg;try{msg=(await r.json()).detail}catch{}throw new Error(msg||'Caption export failed');}
    const blob=await r.blob();let result=document.querySelector('#caption-export-result');if(!result){result=document.createElement('div');result.id='caption-export-result';box.after(result);}if(box.isConnected)addMediaPreview(result,{name:'clipstudio_captioned.mp4',label:'Captioned video',load:()=>blob,replace:true,auto:true});
    box.textContent='✓ Captioned MP4 ready to preview or download';
   }else{
    const r=await fetch(GENERATOR_API+'/captions/transcribe',{method:'POST',headers:await generatorHeaders(),body});
    const data=await r.json();if(!r.ok)throw new Error(data.detail||'Transcription failed');
    document.querySelector('#caption-cues').value=data.cues.map(c=>`${c.start.toFixed(2)} | ${c.end.toFixed(2)} | ${c.text}`).join('\\n');
    window.clipstudioUpdateCaptionPreview?.();
    box.textContent=`✓ ${data.cues.length} timed captions. Edit them below.`;
   }
  }catch(e){box.textContent=safeError(e);}finally{button.disabled=false;}
 }
 document.querySelector('#auto-caption-run')?.addEventListener('click',()=>runCaption('transcribe'));
 document.querySelector('#caption-burn-export')?.addEventListener('click',()=>runCaption('render'));
}

// V15: non-destructive single-track split editor. Video is processed only at export.
function initV15TimelineSource(){
 const video=document.querySelector('#video-preview');if(!video)return;
 const reset=()=>{if(!Number.isFinite(video.duration)||video.duration<=0)return;state.v15Segments=[{start:0,end:video.duration}];state.v15Undo=[];state.v15Selected=0;renderV15Timeline();};
 video.addEventListener('loadedmetadata',reset,{once:true});
 if(video.readyState>=1)reset();
}
function renderV15Timeline(){
 const track=document.querySelector('#v15-track');if(!track)return;
 const segments=state.v15Segments||[];track.replaceChildren();
 const total=segments.reduce((n,s)=>n+s.end-s.start,0)||1;
 segments.forEach((seg,i)=>{
  const button=document.createElement('button');button.type='button';button.className='v15-segment'+(state.v15Selected===i?' selected':'');
  button.style.flexGrow=Math.max(0.1,(seg.end-seg.start)/total*10);
  button.textContent=`${i+1} · ${seg.start.toFixed(1)}–${seg.end.toFixed(1)}s`;
  button.title=`Select segment ${i+1}`;button.onclick=()=>{state.v15Selected=i;document.querySelector('#video-preview').currentTime=seg.start;renderV15Timeline();};
  track.append(button);
 });
}
function initV15Timeline(){
 const video=document.querySelector('#video-preview');if(!video)return;
 state.v15Segments=[];state.v15Undo=[];state.v15Selected=0;
 const remember=()=>state.v15Undo.push(JSON.stringify(state.v15Segments));
 document.querySelector('#v15-split')?.addEventListener('click',()=>{
  const at=video.currentTime,segments=state.v15Segments||[],i=segments.findIndex(s=>at>s.start+0.1&&at<s.end-0.1);
  if(i<0)return;remember();const s=segments[i];segments.splice(i,1,{start:s.start,end:at},{start:at,end:s.end});state.v15Selected=i+1;renderV15Timeline();
 });
 document.querySelector('#v15-delete')?.addEventListener('click',()=>{
  const segments=state.v15Segments||[];if(segments.length<2)return;remember();segments.splice(state.v15Selected,1);state.v15Selected=Math.max(0,Math.min(state.v15Selected,segments.length-1));renderV15Timeline();
 });
 document.querySelector('#v15-undo')?.addEventListener('click',()=>{const previous=state.v15Undo?.pop();if(previous){state.v15Segments=JSON.parse(previous);state.v15Selected=0;renderV15Timeline();}});
 document.querySelector('#v15-reset-timeline')?.addEventListener('click',()=>{if(video.duration){remember();state.v15Segments=[{start:0,end:video.duration}];state.v15Selected=0;renderV15Timeline();}});
 video.addEventListener('timeupdate',()=>{const el=document.querySelector('#v15-playhead');if(el)el.textContent=video.currentTime.toFixed(1)+'s';});
 initV15TimelineSource();
}

function restoreGeneratedShort(){
 const item=state.generatedShort;if(!item)return;
 state.selectedFile=item.file;
 const input=document.querySelector('#video-file'),video=document.querySelector('#video-preview');
 if(video){video.src=URL.createObjectURL(item.file);video.dataset.blob=video.src;document.querySelector('.preview-placeholder')?.remove();video.onloadedmetadata=()=>{const end=document.querySelector('[name="end"]');if(end)end.value=video.duration.toFixed(2);initV15TimelineSource();};}
 const title=document.querySelector('#project-form [name="title"]');if(title)title.value=item.title;
 const cues=document.querySelector('#caption-cues');if(cues)cues.value=item.cues.map(c=>`${Number(c.start).toFixed(2)} | ${Number(c.end).toFixed(2)} | ${c.text}`).join('\n');
 document.querySelector('#generated-short-notice')?.removeAttribute('hidden');
 window.clipstudioUpdateCaptionPreview?.();
}

function initV17PreviewRatio(){
 if(state.page!=='editor')return;
 const video=document.querySelector('#video-preview'),frame=document.querySelector('#preview-frame'),label=document.querySelector('#preview-ratio-label');
 if(!video||!frame)return;
 const update=()=>{
  if(!video.videoWidth||!video.videoHeight)return;
  const w=video.videoWidth,h=video.videoHeight;
  frame.style.setProperty('aspect-ratio',w+'/'+h,'important');
  frame.style.setProperty('width',`min(100%, ${Math.round(450*w/h)}px)`,'important');
  frame.style.setProperty('height','auto','important');
  frame.classList.add('v17-original-preview');
  if(label)label.textContent=`PREVIEW · ${w} × ${h} · ${(w/h).toFixed(2)}:1`;
 };
 video.addEventListener('loadedmetadata',update);if(video.readyState>=1)update();
}
async function initV17OptionalDownload(){
 const button=document.querySelector('#generator-download-source');if(!button)return;
 button.addEventListener('click',async()=>{
  const status=document.querySelector('#generator-download-status'),bar=document.querySelector('#generator-download-progress'),result=document.querySelector('#generator-download-result');
  const url=document.querySelector('#project-form input[name="source"]')?.value.trim();
  if(!url||!publicYoutubeId(url)){status.textContent='Paste a valid YouTube video URL first.';return;}
  button.disabled=true;bar.hidden=false;bar.value=0;result.replaceChildren();status.textContent='Preparing full video download…';
  try{
   const fd=new FormData();fd.set('url',url);fd.set('format','mp4');fd.set('quality','720');fd.set('rights_confirmed','true');
   const response=await fetch(GENERATOR_API+'/media/download',{method:'POST',headers:await generatorHeaders(),body:fd});
   const data=await response.json();if(!response.ok)throw new Error(data.detail||'Download failed');
   const token=(await generatorHeaders()).Authorization.slice(7);activeTabJobs.set(data.job_id,token);
   const deadline=Date.now()+LONG_POLL_LIMIT_MS;
   while(Date.now()<deadline){
    await new Promise(resolve=>setTimeout(resolve,2500));
    const r=await fetch(GENERATOR_API+'/jobs/'+encodeURIComponent(data.job_id),{headers:await generatorHeaders()});
    const job=await r.json();if(!r.ok)throw new Error(job.detail||'Download status failed');
    status.textContent='';bar.value=Math.max(0,Math.min(100,Number(job.percent)||0));
    if(job.status==='error'||job.status==='cancelled')throw new Error(job.progress||job.status);
    if(job.status==='done'){
     const link=document.createElement('a');link.className='btn primary';link.textContent='⬇ Save full video to device';link.href=GENERATOR_API+job.url;link.rel='noopener noreferrer';link.download=job.filename||'source.mp4';
     result.append(link);addMediaPreview(result,{name:job.filename||'source.mp4',label:'Full source video',url:link.href,download:false});status.textContent='Ready to preview or download. You can also generate 8 Shorts below.';bar.value=100;activeTabJobs.delete(data.job_id);break;
    }
   }
  }catch(err){status.textContent='⚠ '+(err.message||'Download failed');}finally{button.disabled=false;}
 });
}

function mountPromoVideos(){
  for(const video of app.querySelectorAll('video.nova-real-video')){
    video.muted=true; video.defaultMuted=true; video.playsInline=true;
    const notice=document.createElement('div'); notice.className='nova-video-notice'; notice.hidden=true; video.after(notice);
    const fail=()=>{notice.textContent='Video unavailable. Check that public/media contains the MP4 file.';notice.hidden=false;};
    video.addEventListener('error',fail);
    video.addEventListener('playing',()=>{notice.hidden=true;});
    if(video.error)fail();
    video.play().catch(()=>{if(!video.error){notice.textContent='Press Play to watch the video.';notice.hidden=false;}});
  }
}

function ensureTawkLoaded(onReady){
 window.Tawk_API=window.Tawk_API||{};
 window.Tawk_LoadStart=window.Tawk_LoadStart||new Date();
 const prevOnLoad=window.Tawk_API.onLoad;
 window.Tawk_API.onLoad=()=>{
  if(typeof prevOnLoad==='function')prevOnLoad();
  if(typeof onReady==='function')onReady();
 };
 if(!cs27SupportLoaded){
  cs27SupportLoaded=true;
  const script=document.createElement('script');
  script.async=true;
  script.src='https://embed.tawk.to/6b04d0c58e6f59d4de4998d2/1k85cv14b';
  script.crossOrigin='anonymous';
  document.head.append(script);
 }else if(typeof window.Tawk_API.showWidget==='function'||typeof window.Tawk_API.maximize==='function'){
  if(typeof onReady==='function')onReady();
 }
}

function openTawkSupport(){
 ensureTawkLoaded(()=>{
  window.Tawk_API?.showWidget?.();
  if(typeof window.Tawk_API?.maximize==='function'){
   window.Tawk_API.maximize();
  }
 });
}

function mountSupportChat(){
 const visible=state.page==='contact';
 if(visible&&!cs27SupportLoaded){
  ensureTawkLoaded(()=>{
   if(state.page==='contact')window.Tawk_API?.showWidget?.();
   else window.Tawk_API?.hideWidget?.();
  });
 }
 else if(visible)window.Tawk_API?.showWidget?.();
 else window.Tawk_API?.hideWidget?.();
}

// --- Integrated Modules: Support Agent, Creative & Security Helpers, Clip Runner, Assistant ---
async function askSupportAgentWithBackend(apiBase, message, lang = 'en', context = {}) {
  const localFallback = askSupportAgent(message, lang, context);
  if (!apiBase) return localFallback;
  try {
    const res = await fetch(`${String(apiBase).replace(/\/$/, '')}/support/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, lang, context }),
    });
    if (!res.ok) return localFallback;
    const data = await res.json();
    return Object.assign({}, localFallback, data);
  } catch {
    return localFallback;
  }
}

async function fetchCreativeStatus(apiBase) {
  const base = String(apiBase || GENERATOR_API || '').replace(/\/$/, '');
  if (!base) return { ok: false, error: 'Backend API URL not configured' };
  const res = await fetch(`${base}/creative/status`, { cache: 'no-store' });
  if (!res.ok) return { ok: false, status: res.status, error: `HTTP ${res.status}` };
  return { ok: true, data: await res.json() };
}

async function fetchSecurityOverview(apiBase, headers = {}) {
  const base = String(apiBase || GENERATOR_API || '').replace(/\/$/, '');
  if (!base) return { ok: false, error: 'Backend API URL not configured' };
  const res = await fetch(`${base}/security/overview`, { headers, cache: 'no-store' });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    return { ok: false, status: res.status, error: errText || `HTTP ${res.status}` };
  }
  return { ok: true, data: await res.json() };
}

async function mountSecurityCenter(){
 const host=document.querySelector('#security-center-view');
 const status=document.querySelector('#security-center-service-status');
 if(!host||!state.user)return;
 let result;
 try{result=await fetchSecurityOverview(GENERATOR_API,await generatorHeaders());}catch{result={ok:false};}
 if(!host.isConnected||state.page!=='security')return;
 if(result?.ok){createSecurityCenterView({container:host,overview:result.data,lang:state.lang});return;}
 if(status){status.hidden=false;status.textContent='Security overview is unavailable because the configured service did not provide data.';}
}
let csRunnerCleanup = null;
let csAssistantCleanup = null;

function mountClipRunnerSection(){
  csRunnerCleanup?.();
  csRunnerCleanup = null;
  if (state.page !== 'runner') return;
  const host = document.querySelector('#cs-clip-runner-host');
  if (host) {
    csRunnerCleanup = mountClipRunner(host) || null;
  }
}

function mountAssistantSection(){
  csAssistantCleanup?.();
  csAssistantCleanup = null;
  if (state.page !== 'assistant') return;
  const aiHost = document.querySelector('#cs-chatgpt-assistant-host');
  if (aiHost) {
    csAssistantCleanup = mountChatGPTAssistant(aiHost, { adapter: CLIPSTUDIO_ASSISTANT_ADAPTER }) || null;
  }
}

function clipRunnerPage(){
  return workspace(`
    <section class="cs-runner-page" aria-label="Clip Runner">
      <div class="cs-page-head">
        <span class="cs-kicker">ARCADE &amp; PAUSE CRÉATIVE</span>
        <h1>Clip Runner</h1>
        <p>Jump over buildings with the ClipStudio scissors mascot. After 400 points, birds and animals appear; day/night switches as you play. Works with keyboard and mobile touch, and offline once cached.</p>
      </div>
      <div id="cs-clip-runner-host"></div>
    </section>
  `);
}

function assistantPage(){
  return workspace(`
    <section class="cs-assistant-page" aria-label="ClipStudio Assistant">
      <div class="cs-page-head">
        <span class="cs-kicker">LOCAL ASSISTANT</span>
        <h1>ClipStudio Assistant</h1>
        <p>Interactive helper inside ClipStudio. For live human support, please use the Support page (Tawk.to).</p>
      </div>
      <div class="cs-assistant-section" id="cs-chatgpt-assistant-host"></div>
    </section>
  `);
}

window.ClipStudioModules = Object.assign(window.ClipStudioModules || {}, {
  mountChatGPTAssistant,
  CLIPSTUDIO_ASSISTANT_ADAPTER,
  mountClipRunner,
  askSupportAgent,
  askSupportAgentWithBackend,
  createSecurityCenterView,
  fetchCreativeStatus,
  fetchSecurityOverview,
  openTawkSupport,
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
