const REGEX_PRESETS = [
  {
    label: 'Email',
    pattern: '([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})',
    flags: 'gi',
    sample: 'Contatos: dev@devforge.io, suporte@empresa.com.br e invalido@teste'
  },
  {
    label: 'URL HTTPS',
    pattern: 'https?:\\/\\/[\\w.-]+(?:\\.[\\w\\.-]+)+[\\w\\-._~:/?#[\\]@!$&\'()*+,;=.]+',
    flags: 'gi',
    sample: 'Docs em https://github.com/JoseFilhoMax/devforge-tools ou http://localhost:8080/api'
  },
  {
    label: 'CPF',
    pattern: '\\b(\\d{3})\\.(\\d{3})\\.(\\d{3})-(\\d{2})\\b',
    flags: 'g',
    sample: 'Clientes: 123.456.789-01 e 987.654.321-00 (incompleto: 111.222.33-44)'
  },
  {
    label: 'Data ISO',
    pattern: '(\\d{4})-(\\d{2})-(\\d{2})',
    flags: 'g',
    sample: 'Releases: 2026-01-15, 2026-06-30 e 2026-12-19'
  },
  {
    label: 'Cor Hex',
    pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b',
    flags: 'gi',
    sample: 'Paleta: #6366f1, #06b6d4, #fff e texto comum #zzzzzz'
  },
  {
    label: 'IPv4',
    pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\b',
    flags: 'g',
    sample: 'Servidores: 192.168.0.1, 10.0.0.42 e inválido 999.10.2.1'
  }
];

export const regexTesterTool = {
  id: 'regex',
  name: 'Regex Tester',
  category: 'Texto',
  icon: '.*',
  description: 'Teste expressões regulares em tempo real com destaque de correspondências, grupos de captura e substituição.',
  keywords: ['regex', 'regexp', 'match', 'replace', 'pattern', 'expressao regular'],

  render(container, { copyToClipboard, escapeHtml }) {
    const presetButtons = REGEX_PRESETS.map(
      (preset, index) => `<button class="btn btn-secondary" data-preset="${index}">${preset.label}</button>`
    ).join('');

    container.innerHTML = `
      <div class="panel">
        <div class="toolbar">
          <div class="toolbar-group">
            <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">Presets:</span>
            ${presetButtons}
          </div>
          <div class="toolbar-group">
            <button class="btn btn-ghost" id="regexCopyBtn">Copiar Regex</button>
          </div>
        </div>

        <div class="split-grid" style="grid-template-columns: 3fr 1fr; margin-bottom: 14px;">
          <div>
            <label class="field-label" for="regexPattern">Expressão Regular (Pattern)</label>
            <input type="text" id="regexPattern" class="text-input" style="font-family: var(--font-mono);" placeholder="Ex: ([a-z]+)@([a-z]+\\.com)" />
          </div>
          <div>
            <label class="field-label" for="regexFlags">Flags</label>
            <input type="text" id="regexFlags" class="text-input" style="font-family: var(--font-mono);" value="gi" placeholder="gimsu" />
          </div>
        </div>

        <div class="status-banner hidden" id="regexStatus"></div>

        <div class="split-grid">
          <div>
            <label class="field-label" for="regexText">Texto de teste</label>
            <textarea id="regexText" class="code-input" style="min-height: 200px;" spellcheck="false"></textarea>
          </div>
          <div>
            <div class="field-label">
              <span>Correspondências destacadas</span>
              <span id="regexMatchBadge" class="tag">0 matches</span>
            </div>
            <div id="regexHighlight" class="highlight-box" style="min-height: 200px;"></div>
          </div>
        </div>

        <div style="margin-top: 16px;">
          <label class="field-label" for="regexReplace">Substituição (opcional — suporta $1, $2, $&)</label>
          <input type="text" id="regexReplace" class="text-input" style="font-family: var(--font-mono); margin-bottom: 10px;" placeholder="Ex: [$1]" />
          <div id="regexReplaceResult" class="highlight-box" style="min-height: 64px; display: none;"></div>
        </div>

        <div style="margin-top: 18px; overflow-x: auto;">
          <div class="field-label"><span>Tabela de Matches e Grupos de Captura</span></div>
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Match</th>
                <th>Índice</th>
                <th>Grupos</th>
              </tr>
            </thead>
            <tbody id="regexMatchesBody"></tbody>
          </table>
        </div>
      </div>
    `;

    const patternEl = container.querySelector('#regexPattern');
    const flagsEl = container.querySelector('#regexFlags');
    const textEl = container.querySelector('#regexText');
    const replaceEl = container.querySelector('#regexReplace');
    const replaceResultEl = container.querySelector('#regexReplaceResult');
    const statusEl = container.querySelector('#regexStatus');
    const highlightEl = container.querySelector('#regexHighlight');
    const badgeEl = container.querySelector('#regexMatchBadge');
    const matchesBodyEl = container.querySelector('#regexMatchesBody');

    function evaluate() {
      const pattern = patternEl.value;
      const flags = flagsEl.value.trim();
      const text = textEl.value;

      if (!pattern) {
        statusEl.className = 'status-banner hidden';
        highlightEl.textContent = text;
        badgeEl.textContent = '0 matches';
        badgeEl.className = 'tag';
        matchesBodyEl.innerHTML = '<tr><td colspan="4" style="color: var(--text-muted);">Digite uma expressão regular acima.</td></tr>';
        replaceResultEl.style.display = 'none';
        return;
      }

      let regex;
      try {
        regex = new RegExp(pattern, flags);
        statusEl.className = 'status-banner hidden';
      } catch (err) {
        statusEl.className = 'status-banner error';
        statusEl.textContent = `Regex inválida: ${err.message}`;
        highlightEl.textContent = text;
        badgeEl.textContent = 'Erro';
        badgeEl.className = 'tag tag-danger';
        matchesBodyEl.innerHTML = '';
        replaceResultEl.style.display = 'none';
        return;
      }

      const matches = [];
      if (regex.global) {
        let match;
        let guard = 0;
        while ((match = regex.exec(text)) !== null && guard < 500) {
          guard++;
          matches.push({
            value: match[0],
            index: match.index,
            groups: match.slice(1)
          });
          if (match[0].length === 0) {
            regex.lastIndex++;
          }
        }
      } else {
        const match = regex.exec(text);
        if (match) {
          matches.push({
            value: match[0],
            index: match.index,
            groups: match.slice(1)
          });
        }
      }

      // Build safe highlighted HTML
      let cursor = 0;
      let highlighted = '';
      for (const item of matches) {
        highlighted += escapeHtml(text.slice(cursor, item.index));
        highlighted += `<mark>${escapeHtml(item.value || '∅')}</mark>`;
        cursor = item.index + item.value.length;
      }
      highlighted += escapeHtml(text.slice(cursor));
      highlightEl.innerHTML = highlighted;

      badgeEl.textContent = `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`;
      badgeEl.className = matches.length > 0 ? 'tag tag-success' : 'tag';

      if (matches.length === 0) {
        matchesBodyEl.innerHTML = '<tr><td colspan="4" style="color: var(--text-muted);">Nenhuma correspondência encontrada.</td></tr>';
      } else {
        matchesBodyEl.innerHTML = matches
          .map((item, idx) => {
            const groupsStr = item.groups.length
              ? item.groups.map((g, i) => `<code>$${i + 1}: ${escapeHtml(g ?? 'undefined')}</code>`).join(' ')
              : '<span style="color: var(--text-muted);">—</span>';
            return `
              <tr>
                <td>${idx + 1}</td>
                <td><code>${escapeHtml(item.value)}</code></td>
                <td>${item.index}</td>
                <td>${groupsStr}</td>
              </tr>
            `;
          })
          .join('');
      }

      if (replaceEl.value !== '') {
        replaceResultEl.style.display = 'block';
        replaceResultEl.textContent = text.replace(new RegExp(pattern, flags), replaceEl.value);
      } else {
        replaceResultEl.style.display = 'none';
      }
    }

    container.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = REGEX_PRESETS[Number(btn.dataset.preset)];
        patternEl.value = preset.pattern;
        flagsEl.value = preset.flags;
        textEl.value = preset.sample;
        evaluate();
      });
    });

    container.querySelector('#regexCopyBtn').addEventListener('click', () => {
      copyToClipboard(`/${patternEl.value}/${flagsEl.value}`, 'Expressão copiada!');
    });

    [patternEl, flagsEl, textEl, replaceEl].forEach((el) => {
      el.addEventListener('input', evaluate);
    });

    // Load first preset by default
    patternEl.value = REGEX_PRESETS[0].pattern;
    flagsEl.value = REGEX_PRESETS[0].flags;
    textEl.value = REGEX_PRESETS[0].sample;
    evaluate();
  }
};
