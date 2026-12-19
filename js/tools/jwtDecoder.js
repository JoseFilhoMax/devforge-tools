const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
  'eyJzdWIiOiJ1c2VyXzIwMjYiLCJuYW1lIjoiSm9zZUZpbGhvTWF4Iiwicm9sZSI6ImRldmVsb3BlciIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjoxODkzNDU2MDAwfQ.' +
  'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';

function decodeBase64Url(segment) {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function formatUnixTime(seconds) {
  if (typeof seconds !== 'number') return '—';
  return new Date(seconds * 1000).toLocaleString('pt-BR');
}

export const jwtDecoderTool = {
  id: 'jwt',
  name: 'JWT Decoder',
  category: 'Segurança',
  icon: '🔑',
  description: 'Inspecione Header, Payload, assinatura e status de expiração de JSON Web Tokens localmente.',
  keywords: ['jwt', 'token', 'auth', 'bearer', 'decode', 'oauth'],

  render(container, { copyToClipboard }) {
    container.innerHTML = `
      <div class="panel">
        <div class="toolbar">
          <div class="toolbar-group">
            <button class="btn btn-secondary" id="jwtSampleBtn">Carregar exemplo</button>
            <button class="btn btn-ghost" id="jwtClearBtn">Limpar</button>
          </div>
          <div class="toolbar-group">
            <span id="jwtExpBadge" class="tag">Aguardando token</span>
          </div>
        </div>

        <div class="status-banner hidden" id="jwtStatus"></div>

        <div style="margin-bottom: 16px;">
          <label class="field-label" for="jwtInput">Token JWT (Header.Payload.Signature)</label>
          <textarea
            id="jwtInput"
            class="code-input"
            style="min-height: 110px;"
            spellcheck="false"
            placeholder="Cole seu JWT aqui..."
          ></textarea>
        </div>

        <div class="split-grid">
          <div>
            <div class="field-label">
              <span>Header (Algoritmo e Tipo)</span>
              <button class="btn btn-ghost" id="jwtCopyHeaderBtn" style="padding: 3px 9px; font-size: 0.76rem;">Copiar</button>
            </div>
            <pre id="jwtHeaderOut" class="code-output" style="min-height: 190px;"></pre>
          </div>
          <div>
            <div class="field-label">
              <span>Payload (Claims)</span>
              <button class="btn btn-ghost" id="jwtCopyPayloadBtn" style="padding: 3px 9px; font-size: 0.76rem;">Copiar</button>
            </div>
            <pre id="jwtPayloadOut" class="code-output" style="min-height: 190px;"></pre>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-pill">Algoritmo: <strong id="jwtAlg">—</strong></div>
          <div class="stat-pill">Emitido em (iat): <strong id="jwtIat">—</strong></div>
          <div class="stat-pill">Expira em (exp): <strong id="jwtExp">—</strong></div>
        </div>
      </div>
    `;

    const inputEl = container.querySelector('#jwtInput');
    const statusEl = container.querySelector('#jwtStatus');
    const headerOutEl = container.querySelector('#jwtHeaderOut');
    const payloadOutEl = container.querySelector('#jwtPayloadOut');
    const expBadgeEl = container.querySelector('#jwtExpBadge');
    const algEl = container.querySelector('#jwtAlg');
    const iatEl = container.querySelector('#jwtIat');
    const expEl = container.querySelector('#jwtExp');

    function resetOutputs() {
      headerOutEl.textContent = '';
      payloadOutEl.textContent = '';
      algEl.textContent = '—';
      iatEl.textContent = '—';
      expEl.textContent = '—';
    }

    function decodeJwt() {
      const token = inputEl.value.trim().replace(/^Bearer\s+/i, '');
      if (!token) {
        statusEl.className = 'status-banner hidden';
        expBadgeEl.textContent = 'Aguardando token';
        expBadgeEl.className = 'tag';
        resetOutputs();
        return;
      }

      const parts = token.split('.');
      if (parts.length !== 3) {
        statusEl.className = 'status-banner error';
        statusEl.textContent = 'Formato inválido: um JWT deve possuir exatamente 3 segmentos separados por ponto (.).';
        expBadgeEl.textContent = 'Inválido';
        expBadgeEl.className = 'tag tag-danger';
        resetOutputs();
        return;
      }

      try {
        const header = JSON.parse(decodeBase64Url(parts[0]));
        const payload = JSON.parse(decodeBase64Url(parts[1]));

        headerOutEl.textContent = JSON.stringify(header, null, 2);
        payloadOutEl.textContent = JSON.stringify(payload, null, 2);
        algEl.textContent = header.alg || '—';
        iatEl.textContent = formatUnixTime(payload.iat);
        expEl.textContent = formatUnixTime(payload.exp);

        statusEl.className = 'status-banner success';
        statusEl.textContent = 'Token decodificado localmente. Atenção: a assinatura criptográfica não é verificada no navegador.';

        if (typeof payload.exp === 'number') {
          const isExpired = Date.now() >= payload.exp * 1000;
          expBadgeEl.textContent = isExpired ? 'Expirado' : 'Dentro da validade';
          expBadgeEl.className = isExpired ? 'tag tag-danger' : 'tag tag-success';
        } else {
          expBadgeEl.textContent = 'Sem expiração (exp)';
          expBadgeEl.className = 'tag tag-warning';
        }
      } catch (err) {
        statusEl.className = 'status-banner error';
        statusEl.textContent = `Não foi possível decodificar o JWT: ${err.message}`;
        expBadgeEl.textContent = 'Erro';
        expBadgeEl.className = 'tag tag-danger';
        resetOutputs();
      }
    }

    inputEl.addEventListener('input', decodeJwt);
    container.querySelector('#jwtSampleBtn').addEventListener('click', () => {
      inputEl.value = SAMPLE_JWT;
      decodeJwt();
    });
    container.querySelector('#jwtClearBtn').addEventListener('click', () => {
      inputEl.value = '';
      decodeJwt();
    });
    container.querySelector('#jwtCopyHeaderBtn').addEventListener('click', () => {
      copyToClipboard(headerOutEl.textContent, 'Header JWT copiado!');
    });
    container.querySelector('#jwtCopyPayloadBtn').addEventListener('click', () => {
      copyToClipboard(payloadOutEl.textContent, 'Payload JWT copiado!');
    });

    inputEl.value = SAMPLE_JWT;
    decodeJwt();
  }
};
