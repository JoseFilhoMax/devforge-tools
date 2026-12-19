import { tools } from './tools/registry.js';

const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebarBackdrop');
const sidebarNav = document.getElementById('sidebarNav');
const toolSearchInput = document.getElementById('toolSearchInput');
const workspace = document.getElementById('workspace');
const pageTitle = document.getElementById('pageTitle');
const pageSubtitle = document.getElementById('pageSubtitle');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeIcon = document.getElementById('themeIcon');
const themeLabel = document.getElementById('themeLabel');
const toastContainer = document.getElementById('toastContainer');

let currentRoute = 'home';

export function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 2800);
}

export async function copyToClipboard(text, label = 'Copiado para a área de transferência!') {
  if (!text) {
    showToast('Nada para copiar.', 'error');
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast(label, 'success');
  } catch {
    showToast('Não foi possível copiar automaticamente.', 'error');
  }
}

export function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('devforge-theme', theme);
  const isDark = theme === 'dark';
  themeIcon.textContent = isDark ? '☀️' : '🌙';
  themeLabel.textContent = isDark ? 'Claro' : 'Escuro';
}

function initTheme() {
  const saved = localStorage.getItem('devforge-theme');
  if (saved === 'light' || saved === 'dark') {
    applyTheme(saved);
  } else {
    applyTheme('dark');
  }

  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

function closeMobileSidebar() {
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
}

function openMobileSidebar() {
  sidebar.classList.add('open');
  sidebarBackdrop.classList.add('open');
}

function renderNav(filterText = '') {
  const query = filterText.trim().toLowerCase();
  const filtered = tools.filter((tool) => {
    if (!query) return true;
    const haystack = `${tool.name} ${tool.category} ${tool.description} ${(tool.keywords || []).join(' ')}`.toLowerCase();
    return haystack.includes(query);
  });

  const homeActive = currentRoute === 'home' ? 'active' : '';
  let html = `
    <a href="#home" class="nav-item ${homeActive}" data-route="home">
      <span class="nav-item-icon">🏠</span>
      <span>Visão Geral</span>
    </a>
  `;

  if (filtered.length > 0) {
    html += `<div class="nav-section-label">Ferramentas (${filtered.length})</div>`;
    for (const tool of filtered) {
      const isActive = currentRoute === tool.id ? 'active' : '';
      html += `
        <a href="#${tool.id}" class="nav-item ${isActive}" data-route="${tool.id}">
          <span class="nav-item-icon">${tool.icon}</span>
          <span>${escapeHtml(tool.name)}</span>
        </a>
      `;
    }
  } else if (tools.length > 0) {
    html += `<div class="nav-section-label">Nenhuma ferramenta encontrada</div>`;
  }

  sidebarNav.innerHTML = html;
}

function renderHome() {
  pageTitle.textContent = 'Visão Geral';
  pageSubtitle.textContent = 'Ferramentas rápidas, privadas e sem dependências externas.';

  const cardsHtml = tools.length
    ? tools
        .map(
          (tool) => `
      <article class="tool-card" data-open-tool="${tool.id}" tabindex="0" role="button">
        <div class="tool-card-top">
          <div class="tool-card-icon">${tool.icon}</div>
          <span class="tag">${escapeHtml(tool.category)}</span>
        </div>
        <h3>${escapeHtml(tool.name)}</h3>
        <p>${escapeHtml(tool.description)}</p>
      </article>
    `
        )
        .join('')
    : `
      <div class="panel">
        <p style="color: var(--text-secondary);">Nenhuma ferramenta registrada ainda. Novos módulos estão sendo adicionados via Pull Requests!</p>
      </div>
    `;

  workspace.innerHTML = `
    <section class="hero-banner">
      <h2>Suíte essencial para o dia a dia de desenvolvimento</h2>
      <p>
        Formate JSON, teste expressões regulares em tempo real, inspecione tokens JWT e gere hashes ou UUIDs
        diretamente no navegador — sem enviar nenhum dado para servidores externos.
      </p>
    </section>
    <section class="tools-grid" aria-label="Ferramentas disponíveis">
      ${cardsHtml}
    </section>
  `;

  workspace.querySelectorAll('[data-open-tool]').forEach((card) => {
    const open = () => {
      window.location.hash = `#${card.dataset.openTool}`;
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function renderRoute() {
  const hash = window.location.hash.replace(/^#/, '') || 'home';
  const tool = tools.find((item) => item.id === hash);

  if (!tool) {
    currentRoute = 'home';
    renderNav(toolSearchInput.value);
    renderHome();
    return;
  }

  currentRoute = tool.id;
  pageTitle.textContent = tool.name;
  pageSubtitle.textContent = tool.description;
  renderNav(toolSearchInput.value);
  workspace.innerHTML = '';
  tool.render(workspace, { showToast, copyToClipboard, escapeHtml });
  closeMobileSidebar();
}

function initEvents() {
  window.addEventListener('hashchange', renderRoute);

  toolSearchInput.addEventListener('input', (e) => {
    renderNav(e.target.value);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      toolSearchInput.focus();
    }
  });

  document.getElementById('openSidebarBtn').addEventListener('click', openMobileSidebar);
  document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
  sidebarBackdrop.addEventListener('click', closeMobileSidebar);
}

initTheme();
initEvents();
renderRoute();
