const SAMPLE_JSON = {
  project: 'DevForge Tools',
  version: '1.0.0',
  clientSide: true,
  features: ['JSON Formatter', 'Regex Tester', 'JWT Decoder', 'Crypto & UUID'],
  author: {
    github: 'JoseFilhoMax',
    license: 'MIT'
  },
  metrics: {
    dependencies: 0,
    fast: true
  }
};

function sortObjectKeys(value) {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === 'object') {
    return Object.keys(value)
      .sort((a, b) => a.localeCompare(b))
      .reduce((acc, key) => {
        acc[key] = sortObjectKeys(value[key]);
        return acc;
      }, {});
  }
  return value;
}

function analyzeJson(value) {
  let keysCount = 0;

  function getDepth(node) {
    if (node === null || typeof node !== 'object') return 1;
    if (Array.isArray(node)) {
      if (node.length === 0) return 1;
      return 1 + Math.max(...node.map(getDepth));
    }
    const entries = Object.values(node);
    keysCount += entries.length;
    if (entries.length === 0) return 1;
    return 1 + Math.max(...entries.map(getDepth));
  }

  const maxDepth = getDepth(value);
  const rootType = Array.isArray(value) ? 'Array' : value === null ? 'Null' : typeof value;
  return { keysCount, maxDepth, rootType };
}

export const jsonFormatterTool = {
  id: 'json',
  name: 'JSON Formatter',
  category: 'Dados',
  icon: '{ }',
  description: 'Formate, minifique, ordene chaves, valide sintaxe e inspecione métricas de documentos JSON.',
  keywords: ['json', 'format', 'pretty', 'minify', 'validate', 'beautify'],

  render(container, { showToast, copyToClipboard }) {
    container.innerHTML = `
      <div class="panel">
        <div class="toolbar">
          <div class="toolbar-group">
            <button class="btn btn-primary" id="jsonFormatBtn">Formatar</button>
            <button class="btn btn-secondary" id="jsonMinifyBtn">Minificar</button>
            <button class="btn btn-secondary" id="jsonSortBtn">Ordenar Chaves</button>
            <select class="select-input" id="jsonIndentSelect" style="width: auto; padding: 7px 10px;" aria-label="Indentação">
              <option value="2" selected>2 espaços</option>
              <option value="4">4 espaços</option>
              <option value="tab">Tab</option>
            </select>
          </div>
          <div class="toolbar-group">
            <button class="btn btn-ghost" id="jsonSampleBtn">Exemplo</button>
            <button class="btn btn-ghost" id="jsonCopyBtn">Copiar saída</button>
            <button class="btn btn-ghost" id="jsonDownloadBtn">Baixar .json</button>
            <button class="btn btn-ghost" id="jsonClearBtn">Limpar</button>
          </div>
        </div>

        <div class="status-banner hidden" id="jsonStatus"></div>

        <div class="split-grid">
          <div>
            <label class="field-label" for="jsonInput">
              <span>Entrada JSON</span>
              <span id="jsonInputSize">0 bytes</span>
            </label>
            <textarea
              id="jsonInput"
              class="code-input"
              spellcheck="false"
              placeholder='Cole seu JSON aqui, ex: {"nome": "DevForge", "ativo": true}'
            ></textarea>
          </div>
          <div>
            <div class="field-label">
              <span>Saída</span>
              <span id="jsonOutputSize">0 bytes</span>
            </div>
            <pre id="jsonOutput" class="code-output"></pre>
          </div>
        </div>

        <div class="stats-row" id="jsonStats">
          <div class="stat-pill">Tipo raiz: <strong id="statType">—</strong></div>
          <div class="stat-pill">Chaves: <strong id="statKeys">0</strong></div>
          <div class="stat-pill">Profundidade: <strong id="statDepth">0</strong></div>
        </div>
      </div>
    `;

    const inputEl = container.querySelector('#jsonInput');
    const outputEl = container.querySelector('#jsonOutput');
    const statusEl = container.querySelector('#jsonStatus');
    const indentEl = container.querySelector('#jsonIndentSelect');
    const inputSizeEl = container.querySelector('#jsonInputSize');
    const outputSizeEl = container.querySelector('#jsonOutputSize');
    const statTypeEl = container.querySelector('#statType');
    const statKeysEl = container.querySelector('#statKeys');
    const statDepthEl = container.querySelector('#statDepth');

    let lastOutput = '';

    function byteSize(str) {
      return `${new Blob([str]).size} bytes`;
    }

    function setStatus(type, message) {
      if (!message) {
        statusEl.className = 'status-banner hidden';
        statusEl.textContent = '';
        return;
      }
      statusEl.className = `status-banner ${type}`;
      statusEl.textContent = message;
    }

    function getIndent() {
      return indentEl.value === 'tab' ? '\t' : Number(indentEl.value);
    }

    function processJson(mode = 'format') {
      const raw = inputEl.value.trim();
      inputSizeEl.textContent = byteSize(inputEl.value);

      if (!raw) {
        lastOutput = '';
        outputEl.textContent = '';
        outputSizeEl.textContent = '0 bytes';
        statTypeEl.textContent = '—';
        statKeysEl.textContent = '0';
        statDepthEl.textContent = '0';
        setStatus('', '');
        return;
      }

      try {
        let parsed = JSON.parse(raw);
        if (mode === 'sort') {
          parsed = sortObjectKeys(parsed);
        }

        const formatted = mode === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, getIndent());
        lastOutput = formatted;
        outputEl.textContent = formatted;
        outputSizeEl.textContent = byteSize(formatted);

        const stats = analyzeJson(parsed);
        statTypeEl.textContent = stats.rootType;
        statKeysEl.textContent = String(stats.keysCount);
        statDepthEl.textContent = String(stats.maxDepth);

        setStatus('success', 'JSON válido!');
      } catch (err) {
        setStatus('error', `Erro de sintaxe JSON: ${err.message}`);
      }
    }

    container.querySelector('#jsonFormatBtn').addEventListener('click', () => processJson('format'));
    container.querySelector('#jsonMinifyBtn').addEventListener('click', () => processJson('minify'));
    container.querySelector('#jsonSortBtn').addEventListener('click', () => processJson('sort'));
    indentEl.addEventListener('change', () => {
      if (inputEl.value.trim()) processJson('format');
    });

    container.querySelector('#jsonSampleBtn').addEventListener('click', () => {
      inputEl.value = JSON.stringify(SAMPLE_JSON);
      processJson('format');
    });

    container.querySelector('#jsonCopyBtn').addEventListener('click', () => {
      copyToClipboard(lastOutput, 'JSON copiado!');
    });

    container.querySelector('#jsonDownloadBtn').addEventListener('click', () => {
      if (!lastOutput) {
        showToast('Formate um JSON válido antes de baixar.', 'error');
        return;
      }
      const blob = new Blob([lastOutput], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'devforge-output.json';
      link.click();
      URL.revokeObjectURL(url);
      showToast('Download iniciado!', 'success');
    });

    container.querySelector('#jsonClearBtn').addEventListener('click', () => {
      inputEl.value = '';
      processJson('format');
    });

    inputEl.addEventListener('input', () => {
      inputSizeEl.textContent = byteSize(inputEl.value);
    });

    // Load initial sample so the user sees it working right away
    inputEl.value = JSON.stringify(SAMPLE_JSON);
    processJson('format');
  }
};
