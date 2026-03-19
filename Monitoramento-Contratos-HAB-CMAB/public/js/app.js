const API_URL = `${window.location.origin}/api/contratos`;
let contratos = [];
let editingId = null;

// Carregar contratos ao iniciar
document.addEventListener('DOMContentLoaded', () => {
  loadContratos();
  loadStats();
});

// Carregar todos os contratos
async function loadContratos() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    contratos = data.contratos;
    renderContratos(contratos);
  } catch (error) {
    console.error('Erro ao carregar contratos:', error);
    showError('Erro ao carregar contratos');
  }
}

// Carregar estatísticas
async function loadStats() {
  try {
    const response = await fetch(`${API_URL}/stats`);
    const data = await response.json();

    document.getElementById('totalContratos').textContent = data.total_contratos;
    document.getElementById('valorTotal').textContent = formatCurrency(data.valor_total);
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error);
  }
}

// Renderizar tabela de contratos
function renderContratos(contratosToRender) {
  const tbody = document.getElementById('contratosBody');

  if (contratosToRender.length === 0) {
    tbody.innerHTML = '<tr><td colspan="12" class="loading">Nenhum contrato encontrado</td></tr>';
    return;
  }

  tbody.innerHTML = contratosToRender.map(contrato => `
    <tr>
      <td>${contrato.cnpj}</td>
      <td><strong>${contrato.empresa}</strong></td>
      <td>${contrato.software}</td>
      <td>${formatCurrency(contrato.valor)}</td>
      <td>${contrato.pagamento}</td>
      <td>${contrato.segmento}</td>
      <td>${contrato.contrato}</td>
      <td>${contrato.grau_contrato}</td>
      <td>${contrato.renovacao || '-'}</td>
      <td>${contrato.distrato_contrato || '-'}</td>
      <td><span class="status-badge status-${getStatusClass(contrato.status_produto)}">${contrato.status_produto}</span></td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-edit" onclick="editContrato(${contrato.id})">✏️ Editar</button>
          <button class="btn btn-delete" onclick="deleteContrato(${contrato.id})">🗑️ Excluir</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Filtrar contratos
function filterContratos() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const filtered = contratos.filter(contrato =>
    contrato.cnpj.toLowerCase().includes(searchTerm) ||
    contrato.empresa.toLowerCase().includes(searchTerm) ||
    contrato.software.toLowerCase().includes(searchTerm) ||
    contrato.segmento.toLowerCase().includes(searchTerm)
  );
  renderContratos(filtered);
}

// Abrir modal
function openModal(id = null) {
  const modal = document.getElementById('contratoModal');
  const form = document.getElementById('contratoForm');
  const title = document.getElementById('modalTitle');

  if (id) {
    title.textContent = 'Editar Contrato';
    loadContratoToForm(id);
  } else {
    title.textContent = 'Novo Contrato';
    form.reset();
    editingId = null;
  }

  modal.style.display = 'block';
}

// Fechar modal
function closeModal() {
  const modal = document.getElementById('contratoModal');
  modal.style.display = 'none';
  document.getElementById('contratoForm').reset();
  editingId = null;
}

// Carregar contrato no formulário
function loadContratoToForm(id) {
  const contrato = contratos.find(c => c.id === id);
  if (!contrato) return;

  editingId = id;
  document.getElementById('cnpj').value = contrato.cnpj;
  document.getElementById('empresa').value = contrato.empresa;
  document.getElementById('software').value = contrato.software;
  document.getElementById('valor').value = contrato.valor;
  document.getElementById('pagamento').value = contrato.pagamento;
  document.getElementById('segmento').value = contrato.segmento;
  document.getElementById('contrato').value = contrato.contrato;
  document.getElementById('grau_contrato').value = contrato.grau_contrato;
  document.getElementById('renovacao').value = contrato.renovacao || '';
  document.getElementById('distrato_contrato').value = contrato.distrato_contrato || '';
  document.getElementById('status_produto').value = contrato.status_produto;
}

// Salvar contrato
async function saveContrato(event) {
  event.preventDefault();

  const contratoData = {
    cnpj: document.getElementById('cnpj').value,
    empresa: document.getElementById('empresa').value,
    software: document.getElementById('software').value,
    valor: parseFloat(document.getElementById('valor').value),
    pagamento: document.getElementById('pagamento').value,
    segmento: document.getElementById('segmento').value,
    contrato: document.getElementById('contrato').value,
    grau_contrato: document.getElementById('grau_contrato').value,
    renovacao: document.getElementById('renovacao').value || null,
    distrato_contrato: document.getElementById('distrato_contrato').value || null,
    status_produto: document.getElementById('status_produto').value
  };

  try {
    let response;
    if (editingId) {
      response = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contratoData)
      });
    } else {
      response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contratoData)
      });
    }

    if (response.ok) {
      closeModal();
      loadContratos();
      loadStats();
      showSuccess(editingId ? 'Contrato atualizado com sucesso!' : 'Contrato criado com sucesso!');
    } else {
      showError('Erro ao salvar contrato');
    }
  } catch (error) {
    console.error('Erro ao salvar contrato:', error);
    showError('Erro ao salvar contrato');
  }
}

// Editar contrato
function editContrato(id) {
  openModal(id);
}

// Deletar contrato
async function deleteContrato(id) {
  if (!confirm('Tem certeza que deseja excluir este contrato?')) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      loadContratos();
      loadStats();
      showSuccess('Contrato excluído com sucesso!');
    } else {
      showError('Erro ao excluir contrato');
    }
  } catch (error) {
    console.error('Erro ao excluir contrato:', error);
    showError('Erro ao excluir contrato');
  }
}

// Formatar moeda
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value || 0);
}

// Obter classe de status
function getStatusClass(status) {
  const statusMap = {
    'Implantado': 'implantado',
    'Em Implantação': 'implantacao',
    'Aguardando': 'aguardando',
    'Cancelado': 'cancelado'
  };
  return statusMap[status] || 'implantado';
}

// Mostrar mensagem de sucesso
function showSuccess(message) {
  alert(message);
}

// Mostrar mensagem de erro
function showError(message) {
  alert(message);
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
  const modal = document.getElementById('contratoModal');
  if (event.target === modal) {
    closeModal();
  }
}
