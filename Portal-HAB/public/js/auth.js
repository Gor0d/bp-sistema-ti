// Sistema de Autenticação Frontend

function isLogado() {
  const token = localStorage.getItem('token');
  return !!token;
}

function getToken() {
  return localStorage.getItem('token');
}

function getUsuario() {
  const usuario = localStorage.getItem('usuario');
  return usuario ? JSON.parse(usuario) : null;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = '/login.html';
}

function protegerPagina() {
  if (!isLogado()) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

function mostrarInfoUsuario() {
  const usuario = getUsuario();
  if (!usuario) return;

  const userInfo = document.getElementById('userInfo');
  if (userInfo) {
    userInfo.innerHTML = `
      <div>
        <strong style="color: #005BBB;">${usuario.nome}</strong>
        <span style="color: #0088CC; margin-left: 10px;">${usuario.departamento || ''}</span>
        <span style="color: #999; margin-left: 8px; font-size: 0.85em;">${usuario.permissao}</span>
      </div>
      <button onclick="logout()" class="btn-logout">Sair</button>
    `;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  if (!window.location.pathname.includes('login.html')) {
    if (protegerPagina()) {
      mostrarInfoUsuario();
    }
  }
});
