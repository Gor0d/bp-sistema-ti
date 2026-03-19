const API_URL = `${window.location.origin}/api/sistemas`;
let sistemas = [];
let editingId = null;

document.addEventListener('DOMContentLoaded', () => {
  loadSistemas();
  loadStats();
});

async function loadSistemas() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    sistemas = data.sistemas;
    renderSistemas(sistemas);
  } catch (error) {
    console.error('Erro ao carregar sistemas:', error);
  }
}

async function loadStats() {
  try {
    const response = await fetch(`${API_URL}/stats`);
    const data = await response.json();
    document.getElementById('totalSistemas').textContent = data.total_sistemas;
    document.getElementById('sistemasDesatualizados').textContent = data.sistemas_desatualizados;
    document.getElementById('sistemasAtualizados').textContent = data.total_sistemas - data.sistemas_desatualizados;
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error);
  }
}

function renderSistemas(sistemasToRender) {
  const tbody = document.getElementById('sistemasBody');
  if (sistemasToRender.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="loading">Nenhum sistema encontrado</td></tr>';
    return;
  }

  tbody.innerHTML = sistemasToRender.map(sistema => `
    <tr>
      <td><strong>${sistema.nome_sistema}</strong></td>
      <td>${sistema.categoria}</td>
      <td><code>${sistema.versao_atual}</code></td>
      <td>${sistema.versao_disponivel ? `<code class="version-diff">${sistema.versao_disponivel}</code>` : '-'}</td>
      <td>${sistema.ambiente}</td>
      <td>${sistema.data_atualizacao || '-'}</td>
      <td><span class="status-badge status-${sistema.status_atualizacao.toLowerCase().replace(' ', '-')}">${sistema.status_atualizacao}</span></td>
      <td>${sistema.critica_atualizacao ? `<span class="critica-badge critica-${sistema.critica_atualizacao.toLowerCase()}">${sistema.critica_atualizacao}</span>` : '-'}</td>
      <td>${sistema.responsavel || '-'}</td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-edit" onclick="editSistema(${sistema.id})">✏️</button>
          <button class="btn btn-delete" onclick="deleteSistema(${sistema.id})">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function filterSistemas() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const categoria = document.getElementById('filterCategoria').value;

  const filtered = sistemas.filter(sistema => {
    const matchSearch = sistema.nome_sistema.toLowerCase().includes(searchTerm) ||
                       sistema.versao_atual.toLowerCase().includes(searchTerm);
    const matchCategoria = !categoria || sistema.categoria === categoria;
    return matchSearch && matchCategoria;
  });

  renderSistemas(filtered);
}

function openModal(id = null) {
  const modal = document.getElementById('sistemaModal');
  const form = document.getElementById('sistemaForm');
  const title = document.getElementById('modalTitle');

  if (id) {
    title.textContent = 'Editar Sistema';
    loadSistemaToForm(id);
  } else {
    title.textContent = 'Adicionar Sistema';
    form.reset();
    editingId = null;
  }
  modal.style.display = 'block';
}

function closeModal() {
  document.getElementById('sistemaModal').style.display = 'none';
  document.getElementById('sistemaForm').reset();
  editingId = null;
}

function loadSistemaToForm(id) {
  const sistema = sistemas.find(s => s.id === id);
  if (!sistema) return;

  editingId = id;
  document.getElementById('nome_sistema').value = sistema.nome_sistema;
  document.getElementById('categoria').value = sistema.categoria;
  document.getElementById('versao_atual').value = sistema.versao_atual;
  document.getElementById('versao_disponivel').value = sistema.versao_disponivel || '';
  document.getElementById('ambiente').value = sistema.ambiente;
  document.getElementById('data_atualizacao').value = sistema.data_atualizacao || '';
  document.getElementById('status_atualizacao').value = sistema.status_atualizacao;
  document.getElementById('observacoes').value = sistema.observacoes || '';
  document.getElementById('changelog').value = sistema.changelog || '';
  document.getElementById('responsavel').value = sistema.responsavel || '';
  document.getElementById('critica_atualizacao').value = sistema.critica_atualizacao || '';
}

async function saveSistema(event) {
  event.preventDefault();

  const sistemaData = {
    nome_sistema: document.getElementById('nome_sistema').value,
    categoria: document.getElementById('categoria').value,
    versao_atual: document.getElementById('versao_atual').value,
    versao_disponivel: document.getElementById('versao_disponivel').value || null,
    ambiente: document.getElementById('ambiente').value,
    data_atualizacao: document.getElementById('data_atualizacao').value || null,
    status_atualizacao: document.getElementById('status_atualizacao').value,
    observacoes: document.getElementById('observacoes').value || null,
    changelog: document.getElementById('changelog').value || null,
    responsavel: document.getElementById('responsavel').value || null,
    critica_atualizacao: document.getElementById('critica_atualizacao').value || null
  };

  try {
    let response;
    if (editingId) {
      response = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sistemaData)
      });
    } else {
      response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sistemaData)
      });
    }

    if (response.ok) {
      closeModal();
      loadSistemas();
      loadStats();
      alert(editingId ? 'Sistema atualizado!' : 'Sistema adicionado!');
    }
  } catch (error) {
    console.error('Erro ao salvar sistema:', error);
  }
}

function editSistema(id) {
  openModal(id);
}

async function deleteSistema(id) {
  if (!confirm('Tem certeza que deseja excluir este sistema?')) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (response.ok) {
      loadSistemas();
      loadStats();
      alert('Sistema excluído!');
    }
  } catch (error) {
    console.error('Erro ao excluir sistema:', error);
  }
}

window.onclick = function(event) {
  const modal = document.getElementById('sistemaModal');
  if (event.target === modal) closeModal();
}
