/**
 * ClipStudio Security Center View
 * Exports `createSecurityCenterView` matching the import and exposure in `src/main.js`.
 */

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

/**
 * Renders the Security Center view HTML (or attaches it into a container if provided).
 * Supports both `createSecurityCenterView(options)` returning an HTML string
 * and `createSecurityCenterView({ container, overview, lang, title })`.
 *
 * @param {Object} [options={}]
 * @param {HTMLElement|null} [options.container] Optional DOM element to mount into.
 * @param {Object|null} [options.overview] Optional data returned from `/security/overview`.
 * @param {string} [options.lang='en'] Interface language code ('en' | 'fr' | 'ar' | 'es').
 * @param {string} [options.title] Optional custom heading.
 * @returns {string} HTML markup for the Security Center view.
 */
export function createSecurityCenterView(options = {}) {
  const {
    container = null,
    overview = null,
    lang = 'en',
    title,
  } = options || {};

  const labels = {
    en: {
      kicker: 'CLIPSTUDIO · SECURITY',
      heading: title || 'Security Center',
      subtitle: 'Review the current security posture and backend overview for ClipStudio.',
      status: 'Status',
      ok: 'Connected',
      unavailable: 'No security overview data loaded yet.',
      summary: 'Overview data',
      details: 'Details',
    },
    fr: {
      kicker: 'CLIPSTUDIO · SÉCURITÉ',
      heading: title || 'Centre de sécurité',
      subtitle: 'Consultez l’état de sécurité actuel et les données du serveur pour ClipStudio.',
      status: 'Statut',
      ok: 'Connecté',
      unavailable: 'Aucune donnée de sécurité chargée pour le moment.',
      summary: 'Données de vue d’ensemble',
      details: 'Détails',
    },
    ar: {
      kicker: 'CLIPSTUDIO · الأمان',
      heading: title || 'مركز الأمان',
      subtitle: 'راجع حالة الأمان الحالية ونظرة عامة من الخادم لمشروع ClipStudio.',
      status: 'الحالة',
      ok: 'متصل',
      unavailable: 'لم يتم تحميل بيانات نظرة الأمان بعد.',
      summary: 'بيانات النظرة العامة',
      details: 'التفاصيل',
    },
    es: {
      kicker: 'CLIPSTUDIO · SEGURIDAD',
      heading: title || 'Centro de seguridad',
      subtitle: 'Revisa el estado de seguridad actual y el resumen del servidor para ClipStudio.',
      status: 'Estado',
      ok: 'Conectado',
      unavailable: 'Aún no se han cargado datos de seguridad.',
      summary: 'Datos del resumen',
      details: 'Detalles',
    },
  };

  const t = labels[lang] || labels.en;
  const hasOverview = overview && typeof overview === 'object' && !Array.isArray(overview) && Object.keys(overview).length > 0;

  const entries = hasOverview
    ? Object.entries(overview).map(([key, value]) => {
        const display =
          value && typeof value === 'object' ? JSON.stringify(value) : String(value ?? '');
        return `<div class="cs-security-row"><strong>${escapeHtml(key)}</strong><span>${escapeHtml(display)}</span></div>`;
      }).join('')
    : '';

  const html = `
    <section class="panel cs-security-center" aria-label="${escapeHtml(t.heading)}">
      <div class="cs-page-head">
        <span class="cs-kicker">${escapeHtml(t.kicker)}</span>
        <h1>${escapeHtml(t.heading)}</h1>
        <p>${escapeHtml(t.subtitle)}</p>
      </div>
      <div class="cs-security-status">
        <strong>${escapeHtml(t.status)}:</strong>
        <span>${hasOverview ? escapeHtml(t.ok) : escapeHtml(t.unavailable)}</span>
      </div>
      ${
        hasOverview
          ? `<div class="cs-security-overview"><h2>${escapeHtml(t.summary)}</h2>${entries || `<p>${escapeHtml(t.unavailable)}</p>`}</div>`
          : `<p class="media-muted">${escapeHtml(t.unavailable)}</p>`
      }
    </section>
  `.trim();

  if (container && typeof container === 'object' && 'innerHTML' in container) {
    container.innerHTML = html;
  }

  return html;
}

export default createSecurityCenterView;
