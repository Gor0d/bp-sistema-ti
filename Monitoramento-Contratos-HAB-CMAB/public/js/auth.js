// Sistema de Autenticação Frontend

// Verificar se está logado
function isLogado() {
  const token = localStorage.getItem('token');
  return !!token;
}

// Obter token
function getToken() {
  return localStorage.getItem('token');
}

// Obter usuário atual
function getUsuario() {
  const usuario = localStorage.getItem('usuario');
  return usuario ? JSON.parse(usuario) : null;
}

// Verificar permissão
function hasPermissao(permissao) {
  const usuario = getUsuario();
  if (!usuario) return false;

  const hierarquia = {
    'admin': 3,
    'editor': 2,
    'visualizador': 1
  };

  return hierarquia[usuario.permissao] >= hierarquia[permissao];
}

// Fazer logout
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = '/login.html';
}

// Fazer requisição autenticada
async function fetchAutenticado(url, options = {}) {
  const token = getToken();

  if (!token) {
    logout();
    return;
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    // Se retornar 401, token inválido - fazer logout
    if (response.status === 401) {
      logout();
      return;
    }

    return response;
  } catch (error) {
    console.error('Erro na requisição:', error);
    throw error;
  }
}

// Proteger página - redirecionar para login se não autenticado
function protegerPagina() {
  if (!isLogado()) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

// Mostrar informações do usuário na página
function mostrarInfoUsuario() {
  const usuario = getUsuario();
  if (!usuario) return;

  // Criar elemento de informação do usuário
  const userInfo = document.createElement('div');
  userInfo.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    padding: 10px 20px;
    border-radius: 25px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    display: flex;
    align-items: center;
    gap: 15px;
    z-index: 1000;
  `;

  userInfo.innerHTML = `
    <div style="text-align: right;">
      <div style="font-weight: 600; color: #005BBB;">${usuario.nome}</div>
      <div style="font-size: 0.8em; color: #666;">${usuario.permissao}</div>
    </div>
    <button onclick="logout()" style="
      background: #dc3545;
      color: white;
      border: none;
      padding: 8px 15px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9em;
    ">Sair</button>
  `;

  document.body.appendChild(userInfo);
}

// Ocultar botões baseado em permissão
function gerenciarPermissoes() {
  const usuario = getUsuario();
  if (!usuario) return;

  // Ocultar botões de edição se for apenas visualizador
  if (usuario.permissao === 'visualizador') {
    const botoesEdicao = document.querySelectorAll('.btn-primary, .btn-edit, .btn-delete');
    botoesEdicao.forEach(btn => {
      if (btn.textContent.includes('Novo') || btn.textContent.includes('Editar') || btn.textContent.includes('Deletar')) {
        btn.style.display = 'none';
      }
    });
  }
}

// Verificar autenticação ao carregar a página
window.addEventListener('DOMContentLoaded', () => {
  // Se não estiver na página de login
  if (!window.location.pathname.includes('login.html')) {
    if (protegerPagina()) {
      mostrarInfoUsuario();
      gerenciarPermissoes();
    }
  }
});
