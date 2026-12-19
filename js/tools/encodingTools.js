function toBase64Utf8(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function fromBase64Utf8(b64) {
  const binary = atob(b64.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function computeHash(algorithm, text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateUuidV4() {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function generateSecureToken(length = 32) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*-_';
  const values = crypto.getRandomValues(new Uint32Array(length));
  let result = '';
  for (let i = 0; i < length; i++) {
    result += alphabet[values[i] % alphabet.length];
  }
  return result;
}

export const encodingTools = {
  id: 'encoding',
  name: 'Base64, Hash & UUID',
  category: 'Codificação & Cripto',
  icon: '🔐',
  description: 'Codifique/decodifique Base64 e URL (UTF-8), gere hashes SHA-256/512 via Web Crypto e UUIDs v4.',
  keywords: ['base64', 'url', 'encode', 'decode', 'hash', 'sha256', 'sha512', 'uuid', 'password', 'token'],

  render(container, { copyToClipboard, showToast }) {
    container.innerHTML = `
      <div class="tabs-bar" role="tablist">
        <button class="tab-btn active" data-tab="codec" role="tab">Base64 & URL</button>
        <button class="tab-btn" data-tab="hash" role="tab">Gerador de Hash (SHA)</button>
        <button class="tab-btn" data-tab="uuid" role="tab">UUID v4 & Tokens</button>
      </div>

      <section class="panel" id="tab-codec">
        <div class="toolbar">
          <div class="toolbar-group">
            <button class="btn btn-primary" id="b64EncodeBtn">Base64 Encode</button>
            <button class="btn btn-secondary" id="b64DecodeBtn">Base64 Decode</button>
            <button class="btn btn-secondary" id="urlEncodeBtn">URL Encode</button>
            <button class="btn btn-secondary" id="urlDecodeBtn">URL Decode</button>
          </div>
          <div class="toolbar-group">
            <button class="btn btn-ghost" id="codecSwapBtn">⇄ Inverter</button>
            <button class="btn btn-ghost" id="codecCopyBtn">Copiar saída</button>
          </div>
        </div>
        <div class="status-banner hidden" id="codecStatus"></div>
        <div class="split-grid">
          <div>
            <label class="field-label" for="codecInput">Entrada</label>
            <textarea id="codecInput" class="code-input" style="min-height: 220px;" placeholder="Digite ou cole o texto aqui...">Olá, DevForge Tools! 🚀</textarea>
          </div>
          <div>
            <div class="field-label"><span>Resultado</span></div>
            <pre id="codecOutput" class="code-output" style="min-height: 220px;"></pre>
          </div>
        </div>
      </section>

      <section class="panel" id="tab-hash" style="display: none;">
        <div style="margin-bottom: 14px;">
          <label class="field-label" for="hashInput">Texto para gerar Hash (Web Crypto API)</label>
          <textarea id="hashInput" class="code-input" style="min-height: 110px;" placeholder="Digite um texto para calcular os hashes em tempo real...">DevForge Tools</textarea>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Algoritmo</th>
              <th>Hash Hexadecimal</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>SHA-1</strong></td>
              <td><code id="hashSha1">—</code></td>
              <td><button class="btn btn-ghost" data-copy-hash="hashSha1">Copiar</button></td>
            </tr>
            <tr>
              <td><strong>SHA-256</strong></td>
              <td><code id="hashSha256">—</code></td>
              <td><button class="btn btn-ghost" data-copy-hash="hashSha256">Copiar</button></td>
            </tr>
            <tr>
              <td><strong>SHA-384</strong></td>
              <td><code id="hashSha384">—</code></td>
              <td><button class="btn btn-ghost" data-copy-hash="hashSha384">Copiar</button></td>
            </tr>
            <tr>
              <td><strong>SHA-512</strong></td>
              <td><code id="hashSha512">—</code></td>
              <td><button class="btn btn-ghost" data-copy-hash="hashSha512">Copiar</button></td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="panel" id="tab-uuid" style="display: none;">
        <div class="toolbar">
          <div class="toolbar-group">
            <label for="uuidCount" style="font-size: 0.84rem; color: var(--text-secondary);">Quantidade:</label>
            <select id="uuidCount" class="select-input" style="width: auto; padding: 7px 10px;">
              <option value="1">1</option>
              <option value="5" selected>5</option>
              <option value="10">10</option>
              <option value="25">25</option>
            </select>
            <button class="btn btn-primary" id="genUuidBtn">Gerar UUIDs v4</button>
            <button class="btn btn-secondary" id="genTokenBtn">Gerar Token Seguro (32 chars)</button>
          </div>
          <div class="toolbar-group">
            <button class="btn btn-ghost" id="uuidCopyBtn">Copiar tudo</button>
          </div>
        </div>
        <pre id="uuidOutput" class="code-output" style="min-height: 200px;"></pre>
      </section>
    `;

    // Tab switching
    const tabButtons = container.querySelectorAll('.tab-btn');
    const sections = {
      codec: container.querySelector('#tab-codec'),
      hash: container.querySelector('#tab-hash'),
      uuid: container.querySelector('#tab-uuid')
    };

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        tabButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        Object.entries(sections).forEach(([key, sec]) => {
          sec.style.display = key === btn.dataset.tab ? 'block' : 'none';
        });
      });
    });

    // Codec logic
    const codecInput = container.querySelector('#codecInput');
    const codecOutput = container.querySelector('#codecOutput');
    const codecStatus = container.querySelector('#codecStatus');

    function runCodec(fn) {
      try {
        codecOutput.textContent = fn(codecInput.value);
        codecStatus.className = 'status-banner hidden';
      } catch (err) {
        codecStatus.className = 'status-banner error';
        codecStatus.textContent = `Erro na conversão: ${err.message}`;
      }
    }

    container.querySelector('#b64EncodeBtn').addEventListener('click', () => runCodec(toBase64Utf8));
    container.querySelector('#b64DecodeBtn').addEventListener('click', () => runCodec(fromBase64Utf8));
    container.querySelector('#urlEncodeBtn').addEventListener('click', () => runCodec(encodeURIComponent));
    container.querySelector('#urlDecodeBtn').addEventListener('click', () => runCodec(decodeURIComponent));
    container.querySelector('#codecSwapBtn').addEventListener('click', () => {
      if (!codecOutput.textContent) return;
      codecInput.value = codecOutput.textContent;
      codecOutput.textContent = '';
    });
    container.querySelector('#codecCopyBtn').addEventListener('click', () => {
      copyToClipboard(codecOutput.textContent, 'Resultado copiado!');
    });

    // Hash logic
    const hashInput = container.querySelector('#hashInput');
    const sha1El = container.querySelector('#hashSha1');
    const sha256El = container.querySelector('#hashSha256');
    const sha384El = container.querySelector('#hashSha384');
    const sha512El = container.querySelector('#hashSha512');

    async function updateHashes() {
      const value = hashInput.value;
      if (!window.crypto || !window.crypto.subtle) {
        showToast('Web Crypto API requer contexto seguro (HTTPS ou localhost).', 'error');
        return;
      }
      const [h1, h256, h384, h512] = await Promise.all([
        computeHash('SHA-1', value),
        computeHash('SHA-256', value),
        computeHash('SHA-384', value),
        computeHash('SHA-512', value)
      ]);
      sha1El.textContent = h1;
      sha256El.textContent = h256;
      sha384El.textContent = h384;
      sha512El.textContent = h512;
    }

    hashInput.addEventListener('input', updateHashes);
    container.querySelectorAll('[data-copy-hash]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = container.querySelector(`#${btn.dataset.copyHash}`);
        copyToClipboard(el.textContent, 'Hash copiado!');
      });
    });

    // UUID & Token logic
    const uuidCountEl = container.querySelector('#uuidCount');
    const uuidOutputEl = container.querySelector('#uuidOutput');

    function renderUuids() {
      const count = Number(uuidCountEl.value);
      const list = Array.from({ length: count }, () => generateUuidV4());
      uuidOutputEl.textContent = list.join('\n');
    }

    container.querySelector('#genUuidBtn').addEventListener('click', renderUuids);
    container.querySelector('#genTokenBtn').addEventListener('click', () => {
      const count = Number(uuidCountEl.value);
      const list = Array.from({ length: count }, () => generateSecureToken(32));
      uuidOutputEl.textContent = list.join('\n');
    });
    container.querySelector('#uuidCopyBtn').addEventListener('click', () => {
      copyToClipboard(uuidOutputEl.textContent, 'Valores copiados!');
    });

    // Initial values
    runCodec(toBase64Utf8);
    updateHashes();
    renderUuids();
  }
};
