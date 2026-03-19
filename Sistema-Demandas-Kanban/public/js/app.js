const STATUS_CONFIG = [
  { value: 'Backlog', label: 'Backlog', countId: 'count-Backlog', icon: '📋' },
  { value: 'A Fazer', label: 'A Fazer', countId: 'count-A Fazer', icon: '📝' },
  { value: 'Em Progresso', label: 'Em Progresso', countId: 'count-Em Progresso', icon: '⚡' },
  { value: 'Em Revisão', label: 'Em Revisão', countId: 'count-Em Revisão', icon: '👁️' },
  { value: 'Concluído', label: 'Concluído', countId: 'count-Concluído', icon: '✅' }
];

let demandas = [];
let demandaEditando = null;
let filtroResponsavelAtivo = '';
let filtroPrioridadeAtivo = '';
let draggedElement = null;

document.addEventListener('DOMContentLoaded', () => {
  carregarDemandas();
  carregarStats();
  inicializarDragAndDrop();
});

function normalizarStatus(status) {
  if (status === 'Em Revisao') return 'Em Revisão';
  if (status === 'Concluido') return 'Concluído';
  return status;
}

function obterStatusContagem(stats, status) {
  const chaveNormalizada = normalizarStatus(status);
  return stats.porStatus?.[chaveNormalizada] || stats.porStatus?.[status] || 0;
}

function montarUrlRelatorio(formato) {
  const responsaveisSelecionados = Array.from(document.getElementById('responsaveisRelatorio')?.selectedOptions || [])
    .map((option) => option.value);
  const params = new URLSearchParams();

  responsaveisSelecionados.forEach((responsavel) => params.append('responsaveis', responsavel));

  return params.toString()
    ? `/api/demandas/relatorio/${formato}?${params.toString()}`
    : `/api/demandas/relatorio/${formato}`;
}

async function baixarArquivoRelatorio(botaoId, formato, textoCarregando) {
  const botao = document.getElementById(botaoId);
  const textoOriginal = botao.textContent;

  try {
    botao.disabled = true;
    botao.textContent = textoCarregando;

    const response = await fetch(montarUrlRelatorio(formato));
    if (!response.ok) {
      throw new Error('Não foi possível gerar o relatório.');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    const disposition = response.headers.get('Content-Disposition') || '';
    const nomeArquivo = disposition.match(/filename="(.+)"/)?.[1] || 'relatorio-demandas-ti.pdf';

    link.href = url;
    link.download = nomeArquivo;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Erro ao baixar relatório PDF:', error);
    alert(error.message || 'Erro ao gerar relatório PDF.');
  } finally {
    botao.disabled = false;
    botao.textContent = textoOriginal;
  }
}

async function baixarRelatorioPdf() {
  await baixarArquivoRelatorio('btnRelatorioPdf', 'pdf', 'Gerando PDF...');
}

async function baixarRelatorioExcel() {
  await baixarArquivoRelatorio('btnRelatorioExcel', 'excel', 'Gerando Excel...');
}

async function carregarDemandas() {
  try {
    const response = await fetch('/api/demandas');
    const dados = await response.json();
    demandas = dados.map((demanda) => ({
      ...demanda,
      status: normalizarStatus(demanda.status)
    }));

    preencherFiltros();
    renderizarKanban();
  } catch (error) {
    console.error('Erro ao carregar demandas:', error);
  }
}

async function carregarStats() {
  try {
    const response = await fetch('/api/demandas/stats');
    const stats = await response.json();

    document.getElementById('totalDemandas').textContent = stats.total || 0;
    document.getElementById('backlogCount').textContent = obterStatusContagem(stats, 'Backlog');
    document.getElementById('progressoCount').textContent = obterStatusContagem(stats, 'Em Progresso');
    document.getElementById('revisaoCount').textContent = obterStatusContagem(stats, 'Em Revisão');
    document.getElementById('concluidasCount').textContent = obterStatusContagem(stats, 'Concluído');
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error);
  }
}

function renderizarKanban() {
  STATUS_CONFIG.forEach((statusInfo) => {
    const container = document.getElementById(`column-${statusInfo.value}`);
    if (!container) return;

    container.innerHTML = '';

    let demandasFiltradas = demandas.filter((demanda) => normalizarStatus(demanda.status) === statusInfo.value);

    if (filtroResponsavelAtivo) {
      demandasFiltradas = demandasFiltradas.filter((demanda) => demanda.responsavel === filtroResponsavelAtivo);
    }

    if (filtroPrioridadeAtivo) {
      demandasFiltradas = demandasFiltradas.filter((demanda) => demanda.prioridade === filtroPrioridadeAtivo);
    }

    demandasFiltradas.forEach((demanda) => {
      container.appendChild(criarCard(demanda));
    });

    const contador = document.getElementById(statusInfo.countId);
    if (contador) {
      contador.textContent = demandasFiltradas.length;
    }
  });
}

function criarCard(demanda) {
  const card = document.createElement('div');
  card.className = 'kanban-card';
  card.draggable = true;
  card.dataset.id = demanda.id;

  card.addEventListener('dragstart', dragStart);
  card.addEventListener('dragend', dragEnd);

  const tags = demanda.tags ? demanda.tags.split(',').map((tag) => tag.trim()) : [];
  const tagsHtml = tags.map((tag) => `<span class="tag">${tag}</span>`).join('');

  card.innerHTML = `
    <div class="card-title">${demanda.titulo}</div>
    ${demanda.descricao ? `<div class="card-description">${demanda.descricao}</div>` : ''}

    <div class="card-meta">
      ${demanda.tempo_estimado ? `<span>⏱️ ${demanda.tempo_estimado}</span>` : ''}
      ${demanda.data_entrega ? `<span>📅 ${formatarData(demanda.data_entrega)}</span>` : ''}
    </div>

    ${tagsHtml ? `<div class="card-tags">${tagsHtml}</div>` : ''}

    <div class="card-footer">
      <div class="card-responsavel">👤 ${demanda.responsavel}</div>
      <span class="priority-badge priority-${demanda.prioridade}">${demanda.prioridade}</span>
    </div>

    <div class="card-actions">
      <button class="btn-edit" onclick="editarDemanda(${demanda.id})">Editar</button>
      <button class="btn-delete" onclick="deletarDemanda(${demanda.id})">Deletar</button>
    </div>
  `;

  return card;
}

function inicializarDragAndDrop() {
  document.querySelectorAll('.kanban-column').forEach((column) => {
    column.addEventListener('dragover', allowDrop);
    column.addEventListener('drop', drop);
  });
}

function dragStart(event) {
  draggedElement = this;
  this.classList.add('dragging');
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', this.dataset.id);
}

function dragEnd() {
  this.classList.remove('dragging');
  draggedElement = null;
}

function allowDrop(event) {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
}

async function drop(event) {
  event.preventDefault();

  const column = event.currentTarget?.closest('.kanban-column') || event.target.closest('.kanban-column');
  if (!column) return;

  const demandaId = event.dataTransfer.getData('text/plain') || draggedElement?.dataset.id;
  if (!demandaId) return;

  const novoStatus = column.dataset.status;
  if (!novoStatus) return;

  try {
    const response = await fetch(`/api/demandas/${demandaId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: novoStatus })
    });

    if (!response.ok) {
      throw new Error('Não foi possível atualizar o status da demanda.');
    }

    await carregarDemandas();
    await carregarStats();
  } catch (error) {
    console.error('Erro ao atualizar status:', error);
    alert('Erro ao mover card.');
  } finally {
    draggedElement = null;
  }
}

function openModal() {
  document.getElementById('modal').style.display = 'block';
  if (!demandaEditando) {
    document.getElementById('formDemanda').reset();
    document.getElementById('modalTitle').textContent = 'Nova Demanda';
  }
}

function closeModal() {
  document.getElementById('modal').style.display = 'none';
  document.getElementById('formDemanda').reset();
  document.getElementById('modalTitle').textContent = 'Nova Demanda';
  demandaEditando = null;
}

async function salvarDemanda(event) {
  event.preventDefault();

  const dados = {
    titulo: document.getElementById('titulo').value,
    descricao: document.getElementById('descricao').value,
    responsavel: document.getElementById('responsavel').value,
    prioridade: document.getElementById('prioridade').value,
    status: document.getElementById('status').value,
    tags: document.getElementById('tags').value,
    data_inicio: document.getElementById('data_inicio').value,
    data_entrega: document.getElementById('data_entrega').value,
    tempo_estimado: document.getElementById('tempo_estimado').value
  };

  try {
    const url = demandaEditando ? `/api/demandas/${demandaEditando}` : '/api/demandas';
    const method = demandaEditando ? 'PUT' : 'POST';
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    });

    const result = await response.json();

    if (!response.ok) {
      alert(`Erro: ${result.error}`);
      return;
    }

    alert(result.message);
    closeModal();
    await carregarDemandas();
    await carregarStats();
  } catch (error) {
    alert(`Erro ao salvar demanda: ${error.message}`);
  }
}

async function editarDemanda(id) {
  const demanda = demandas.find((item) => item.id === id);
  if (!demanda) return;

  demandaEditando = id;
  document.getElementById('modalTitle').textContent = 'Editar Demanda';
  document.getElementById('titulo').value = demanda.titulo;
  document.getElementById('descricao').value = demanda.descricao || '';
  document.getElementById('responsavel').value = demanda.responsavel;
  document.getElementById('prioridade').value = demanda.prioridade;
  document.getElementById('status').value = demanda.status;
  document.getElementById('tags').value = demanda.tags || '';
  document.getElementById('data_inicio').value = demanda.data_inicio || '';
  document.getElementById('data_entrega').value = demanda.data_entrega || '';
  document.getElementById('tempo_estimado').value = demanda.tempo_estimado || '';

  openModal();
}

async function deletarDemanda(id) {
  if (!confirm('Tem certeza que deseja deletar esta demanda?')) return;

  try {
    const response = await fetch(`/api/demandas/${id}`, { method: 'DELETE' });
    const result = await response.json();

    if (!response.ok) {
      alert(`Erro: ${result.error}`);
      return;
    }

    alert(result.message);
    await carregarDemandas();
    await carregarStats();
  } catch (error) {
    alert(`Erro ao deletar demanda: ${error.message}`);
  }
}

function preencherFiltros() {
  const selectResp = document.getElementById('filtroResponsavel');
  const selectRelatorio = document.getElementById('responsaveisRelatorio');
  const selectResponsavelForm = document.getElementById('responsavel');
  const responsaveis = [...new Set(demandas.map((demanda) => demanda.responsavel).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));

  selectResp.innerHTML = '<option value="">Todos os Responsáveis</option>';
  if (selectRelatorio) {
    selectRelatorio.innerHTML = '';
  }
  if (selectResponsavelForm) {
    selectResponsavelForm.innerHTML = '<option value="">Selecione...</option>';
  }

  responsaveis.forEach((responsavel) => {
    const option = document.createElement('option');
    option.value = responsavel;
    option.textContent = responsavel;
    selectResp.appendChild(option);

    if (selectResponsavelForm) {
      const optionForm = document.createElement('option');
      optionForm.value = responsavel;
      optionForm.textContent = responsavel;
      selectResponsavelForm.appendChild(optionForm);
    }

    if (selectRelatorio) {
      const optionRelatorio = document.createElement('option');
      optionRelatorio.value = responsavel;
      optionRelatorio.textContent = responsavel;
      selectRelatorio.appendChild(optionRelatorio);
    }
  });

  selectResp.value = filtroResponsavelAtivo;
}

function filtrarPorResponsavel() {
  filtroResponsavelAtivo = document.getElementById('filtroResponsavel').value;
  renderizarKanban();
}

function filtrarPorPrioridade() {
  filtroPrioridadeAtivo = document.getElementById('filtroPrioridade').value;
  renderizarKanban();
}

function formatarData(data) {
  if (!data) return '';
  const valor = new Date(`${data}T00:00:00`);
  return valor.toLocaleDateString('pt-BR');
}

window.onclick = function clicarForaDoModal(event) {
  const modal = document.getElementById('modal');
  if (event.target === modal) {
    closeModal();
  }
};
