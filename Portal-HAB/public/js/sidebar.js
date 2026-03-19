const SIDEBAR_PORTAS = {
  portal: 4044,
  contratos: 4046,
  versoes: 4047,
  projetos: 4048,
  ferias: 4049,
  demandas: 4050
};

function obterUrlSistema(sistema) {
  const protocolo = window.location.protocol || 'http:';
  const host = window.location.hostname || 'localhost';
  const porta = SIDEBAR_PORTAS[sistema];
  return `${protocolo}//${host}:${porta}`;
}

document.addEventListener('DOMContentLoaded', () => {
  const sidebarHTML = `
    <div id="sidebar" class="sidebar">
      <div class="sidebar-header">
        <img src="logo.jpg" alt="HAB" class="sidebar-logo">
        <button class="sidebar-toggle" onclick="toggleSidebar()">☰</button>
      </div>

      <div class="sidebar-nav">
        <a href="${obterUrlSistema('portal')}" class="nav-item" data-sistema="portal" title="Portal Central">
          <span class="nav-icon">🏠</span>
          <span class="nav-text">Portal</span>
        </a>

        <a href="${obterUrlSistema('contratos')}" class="nav-item" data-sistema="contratos" title="Contratos HAB-CMAB">
          <span class="nav-icon">📋</span>
          <span class="nav-text">Contratos</span>
        </a>

        <a href="${obterUrlSistema('versoes')}" class="nav-item" data-sistema="versoes" title="Versões ERPs">
          <span class="nav-icon">🔄</span>
          <span class="nav-text">Versões</span>
        </a>

        <a href="${obterUrlSistema('projetos')}" class="nav-item" data-sistema="projetos" title="Projetos">
          <span class="nav-icon">📊</span>
          <span class="nav-text">Projetos</span>
        </a>

        <a href="${obterUrlSistema('ferias')}" class="nav-item" data-sistema="ferias" title="Férias">
          <span class="nav-icon">📅</span>
          <span class="nav-text">Férias</span>
        </a>

        <a href="${obterUrlSistema('demandas')}" class="nav-item" data-sistema="demandas" title="Demandas Kanban">
          <span class="nav-icon">✅</span>
          <span class="nav-text">Demandas</span>
        </a>
      </div>

      <div class="sidebar-footer">
        <button class="btn-home" onclick="voltarPortal()" title="Voltar ao Portal">
          <span class="nav-icon">🏠</span>
          <span class="nav-text">Voltar ao Portal</span>
        </button>
      </div>
    </div>
  `;

  const container = document.getElementById('sidebar-container');
  if (container) {
    container.innerHTML = sidebarHTML;
  }

  destacarSistemaAtual();
});

function destacarSistemaAtual() {
  const currentPort = window.location.port;
  const portMap = {
    '4044': 'portal',
    '4046': 'contratos',
    '4047': 'versoes',
    '4048': 'projetos',
    '4049': 'ferias',
    '4050': 'demandas'
  };

  const sistema = portMap[currentPort];
  if (sistema) {
    const navItem = document.querySelector(`[data-sistema="${sistema}"]`);
    if (navItem) {
      navItem.classList.add('active');
    }
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.classList.toggle('mobile-open');
  }
}

function voltarPortal() {
  window.location.href = obterUrlSistema('portal');
}

document.addEventListener('click', (e) => {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.querySelector('.sidebar-toggle');

  if (
    window.innerWidth <= 768 &&
    sidebar &&
    !sidebar.contains(e.target) &&
    !toggle?.contains(e.target) &&
    sidebar.classList.contains('mobile-open')
  ) {
    sidebar.classList.remove('mobile-open');
  }
});
