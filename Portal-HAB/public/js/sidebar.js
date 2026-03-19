// Carregar sidebar
document.addEventListener('DOMContentLoaded', () => {
  const sidebarHTML = `
    <div id="sidebar" class="sidebar">
      <div class="sidebar-header">
        <img src="logo.jpg" alt="HAB" class="sidebar-logo">
        <button class="sidebar-toggle" onclick="toggleSidebar()">☰</button>
      </div>

      <div class="sidebar-nav">
        <a href="http://localhost:4000" class="nav-item" data-sistema="portal" title="Portal Central">
          <span class="nav-icon">🏠</span>
          <span class="nav-text">Portal</span>
        </a>

        <a href="http://localhost:3000" class="nav-item" data-sistema="contratos" title="Contratos HAB-CMAB">
          <span class="nav-icon">📋</span>
          <span class="nav-text">Contratos</span>
        </a>

        <a href="http://localhost:3001" class="nav-item" data-sistema="versoes" title="Versões ERPs">
          <span class="nav-icon">🔄</span>
          <span class="nav-text">Versões</span>
        </a>

        <a href="http://localhost:3002" class="nav-item" data-sistema="projetos" title="Projetos">
          <span class="nav-icon">📊</span>
          <span class="nav-text">Projetos</span>
        </a>

        <a href="http://localhost:3003" class="nav-item" data-sistema="ferias" title="Férias">
          <span class="nav-icon">📅</span>
          <span class="nav-text">Férias</span>
        </a>

        <a href="http://localhost:3004" class="nav-item" data-sistema="demandas" title="Demandas Kanban">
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

  // Destacar sistema atual
  destacarSistemaAtual();
});

// Destacar sistema atual
function destacarSistemaAtual() {
  const currentPort = window.location.port;
  const portMap = {
    '4000': 'portal',
    '3000': 'contratos',
    '3001': 'versoes',
    '3002': 'projetos',
    '3003': 'ferias',
    '3004': 'demandas'
  };

  const sistema = portMap[currentPort];
  if (sistema) {
    const navItem = document.querySelector(`[data-sistema="${sistema}"]`);
    if (navItem) {
      navItem.classList.add('active');
    }
  }
}

// Toggle sidebar em mobile
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.classList.toggle('mobile-open');
  }
}

// Voltar ao portal
function voltarPortal() {
  window.location.href = 'http://localhost:4000';
}

// Fechar sidebar ao clicar fora (mobile)
document.addEventListener('click', (e) => {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.querySelector('.sidebar-toggle');

  if (window.innerWidth <= 768 &&
      sidebar &&
      !sidebar.contains(e.target) &&
      !toggle?.contains(e.target) &&
      sidebar.classList.contains('mobile-open')) {
    sidebar.classList.remove('mobile-open');
  }
});
