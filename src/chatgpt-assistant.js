// ClipStudio AI Assistant UI (Clearly marked NOT CONNECTED — zero OpenAI keys in frontend)
export const CLIPSTUDIO_ASSISTANT_ADAPTER = {
  connected: false,
  provider: 'openai-chatgpt-backend-pending',
  statusLabel: 'Non connecté',
  async sendMessage(_payload) {
    return {
      ok: false,
      connected: false,
      error: 'Assistant ChatGPT non connecté : aucun endpoint backend sécurisé n’est configuré pour le moment.'
    };
  }
};

export function mountChatGPTAssistant(container, { adapter = CLIPSTUDIO_ASSISTANT_ADAPTER } = {}) {
  if (!container) return;
  container.innerHTML = `
    <div class="cs-assistant-card" aria-label="Assistant IA ClipStudio">
      <div class="cs-assistant-top">
        <div>
          <h2>Assistant IA ClipStudio (Scripts, Idées, Titres & Aide Outils)</h2>
          <p>Préparation de l’interface — aucune clé API côté frontend.</p>
        </div>
        <span class="cs-assistant-pill">${adapter.statusLabel}</span>
      </div>
      <div class="cs-assistant-log" id="cs-assistant-log"></div>
      <form class="cs-assistant-form" id="cs-assistant-form">
        <input type="text" id="cs-assistant-input" placeholder="Demander un script, des idées Shorts, des titres ou de l’aide..." />
        <button type="submit">Envoyer</button>
      </form>
    </div>
  `;
  const logEl = container.querySelector('#cs-assistant-log');
  const formEl = container.querySelector('#cs-assistant-form');
  const inputEl = container.querySelector('#cs-assistant-input');
  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = (inputEl.value || '').trim();
    if (!q) return;
    const u = document.createElement('div');
    u.className = 'cs-assistant-bubble is-user';
    u.textContent = q;
    logEl.appendChild(u);
    inputEl.value = '';
    const r = await adapter.sendMessage({ prompt: q });
    const s = document.createElement('div');
    s.className = 'cs-assistant-bubble is-status';
    s.textContent = r.error;
    logEl.appendChild(s);
    logEl.scrollTop = logEl.scrollHeight;
  });
}
