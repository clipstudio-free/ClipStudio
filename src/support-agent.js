// ClipStudio AI Customer Support Agent (strictly customer & technical support)
const SUPPORT_KNOWLEDGE = [
  {
    keys: ['login', 'signup', 'sign up', 'password', 'auth', 'account', 'connexion', 'inscription', 'دخول', 'حساب', 'كلمة المرور'],
    reply: {
      en: 'For sign-in or account issues, verify your email confirmation link, check browser cookies/storage, or use password reset. Never share your password or private keys.',
      fr: 'Pour les problèmes de connexion ou de compte, vérifiez votre lien de confirmation e-mail, les cookies du navigateur ou la réinitialisation du mot de passe. Ne partagez jamais votre mot de passe ni vos clés privées.',
      ar: 'لمشاكل تسجيل الدخول أو الحساب، تحقق من رابط تأكيد البريد الإلكتروني، وإعدادات الكوكيز، أو أعد تعيين كلمة المرور. لا تشارك كلمة المرور أو المفاتيح الخاصة أبداً.'
    }
  },
  {
    keys: ['download', 'playlist', '403', 'yt-dlp', 'téléchargement', 'تحميل', 'بلايليست'],
    reply: {
      en: 'For video or playlist downloads, ensure the URL points to publicly accessible content and retry if a transient network or 403/timeout error occurs. Playlists support selection up to 100 items.',
      fr: 'Pour le téléchargement de vidéos ou playlists, vérifiez que le lien est public et réessayez en cas d’erreur réseau, 403 ou timeout. Les playlists permettent la sélection jusqu’à 100 vidéos.',
      ar: 'لتحميل الفيديوهات أو قوائم التشغيل، تأكد من أن الرابط عام وأعد المحاولة عند حدوث خطأ شبكة أو 403 أو انتهاء المهلة. تدعم القوائم تحديد حتى 100 فيديو.'
    }
  },
  {
    keys: ['export', 'watermark', 'shorts', 'editor', 'تصدير', 'علامة مائية', 'مونتاج'],
    reply: {
      en: 'Video exports require supported media formats and active processing capacity. Generated/exported videos include the ClipStudio watermark in the top-right corner.',
      fr: 'L’export vidéo nécessite un format compatible et une capacité de traitement disponible. Les vidéos exportées intègrent le watermark ClipStudio en haut à droite.',
      ar: 'يتطلب تصدير الفيديو صيغة مدعومة وتوفر المعالجة، وتتضمن الفيديوهات المصدّرة علامة ClipStudio المائية في الأعلى يميناً.'
    }
  }
];

export function askSupportAgent(message, lang = 'en', context = {}) {
  const clean = String(message || '').trim();
  const normalizedLang = String(lang || 'en').trim().toLowerCase().slice(0, 2);
  const locale = ['en', 'fr', 'ar'].includes(normalizedLang) ? normalizedLang : 'en';
  const page = context?.page || 'unknown';

  if (!clean) {
    return {
      reply: locale === 'ar' ? 'اكتب وصف المشكلة التي تواجهها في ClipStudio وسأساعدك.' :
             locale === 'fr' ? 'Décrivez le problème rencontré sur ClipStudio afin que je puisse vous aider.' :
             'Describe the issue you are facing on ClipStudio so I can help.',
      escalateTo: 'support@clipstudio.me',
      ticketSent: false
    };
  }

  const lower = clean.toLowerCase();
  for (const item of SUPPORT_KNOWLEDGE) {
    if (item.keys.some((k) => lower.includes(k))) {
      return {
        reply: item.reply[locale],
        escalateTo: 'support@clipstudio.me',
        ticketSent: false,
        summary: { issue: clean, page }
      };
    }
  }

  const fallback = {
    en: `I want to give you accurate help on "${clean}", though I don't have a verified automated fix for this exact case yet. You can reach human support at support@clipstudio.me with this summary (no ticket was auto-submitted).`,
    fr: `Je souhaite vous aider précisément sur "${clean}", mais je n’ai pas encore de solution validée pour ce cas exact. Vous pouvez contacter le support humain à support@clipstudio.me avec ce résumé (aucun ticket n’a été envoyé automatiquement).`,
    ar: `أرغب بمساعدتك بدقة بخصوص "${clean}"، لكن لا يتوفر لدي حل مؤكد لهذه الحالة تحديداً بعد. يمكنك التواصل مع الدعم البشري عبر support@clipstudio.me بهذا الملخص (لم يتم إرسال تذكرة تلقائياً).`
  };

  return {
    reply: fallback[locale],
    escalateTo: 'support@clipstudio.me',
    ticketSent: false,
    summary: { issue: clean, page }
  };
}
