// Estado global
let mesAtual = new Date().getMonth();
let anoAtual = 2026;
let colaboradores = [];
let ferias = [];
let anoFiltro = 2026;
let feriasEditando = null;

// Cores para cada colaborador
const coresColaboradores = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
  '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788'
];

// Inicializar ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
  inicializar();
});

async function inicializar() {
  await carregarDados();
  renderizarCalendario();
  loadStats();
  loadFeriasList();
  loadColaboradoresList();
  preencherSelectColaboradores();
}

// Carregar dados
async function carregarDados() {
  try {
    const [colabRes, feriasRes] = await Promise.all([
      fetch('/api/colaboradores'),
      fetch(`/api/ferias?ano=${anoFiltro}`)
    ]);

    colaboradores = await colabRes.json();
    ferias = await feriasRes.json();
  } catch (error) {
    console.error('Erro ao carregar dados:', error);
  }
}

// Estatísticas
async function loadStats() {
  try {
    const response = await fetch('/api/colaboradores/stats');
    const stats = await response.json();

    document.getElementById('totalColaboradores').textContent = stats.totalColaboradores || 0;
    document.getElementById('feriasPlanejadas').textContent = stats.feriasPlanejadas || 0;
    document.getElementById('feriasAprovadas').textContent = stats.feriasAprovadas || 0;
    document.getElementById('totalDiasExtras').textContent = stats.totalDiasExtras || 0;
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error);
  }
}

// Renderizar calendário
function renderizarCalendario() {
  const calendario = document.getElementById('calendario');
  const mesAnoEl = document.getElementById('mesAno');

  // Atualizar título
  const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  mesAnoEl.textContent = `${meses[mesAtual]} ${anoAtual}`;

  // Limpar calendário
  calendario.innerHTML = '';

  // Headers dos dias da semana
  const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  diasSemana.forEach(dia => {
    const header = document.createElement('div');
    header.className = 'calendar-day-header';
    header.textContent = dia;
    calendario.appendChild(header);
  });

  // Primeiro dia do mês
  const primeiroDia = new Date(anoAtual, mesAtual, 1);
  const ultimoDia = new Date(anoAtual, mesAtual + 1, 0);
  const diasMes = ultimoDia.getDate();
  const diaSemanaInicio = primeiroDia.getDay();

  // Dias do mês anterior
  const mesAnteriorUltimoDia = new Date(anoAtual, mesAtual, 0).getDate();
  for (let i = diaSemanaInicio - 1; i >= 0; i--) {
    const dia = mesAnteriorUltimoDia - i;
    const divDia = criarDiaCalendario(dia, true, -1);
    calendario.appendChild(divDia);
  }

  // Dias do mês atual
  for (let dia = 1; dia <= diasMes; dia++) {
    const divDia = criarDiaCalendario(dia, false, 0);
    calendario.appendChild(divDia);
  }

  // Dias do próximo mês
  const diasRestantes = 42 - (diaSemanaInicio + diasMes);
  for (let dia = 1; dia <= diasRestantes; dia++) {
    const divDia = criarDiaCalendario(dia, true, 1);
    calendario.appendChild(divDia);
  }

  // Renderizar legenda
  renderizarLegenda();
}

function criarDiaCalendario(dia, outroMes, offset) {
  const divDia = document.createElement('div');
  divDia.className = 'calendar-day';

  if (outroMes) {
    divDia.classList.add('outro-mes');
  }

  // Verificar se é hoje
  const hoje = new Date();
  let mesComparar = mesAtual + offset;
  let anoComparar = anoAtual;

  if (mesComparar < 0) {
    mesComparar = 11;
    anoComparar--;
  } else if (mesComparar > 11) {
    mesComparar = 0;
    anoComparar++;
  }

  if (dia === hoje.getDate() && mesComparar === hoje.getMonth() && anoComparar === hoje.getFullYear() && !outroMes) {
    divDia.classList.add('hoje');
  }

  // Número do dia
  const numDia = document.createElement('div');
  numDia.className = 'day-number';
  numDia.textContent = dia;
  divDia.appendChild(numDia);

  // Adicionar férias neste dia
  const dataAtual = new Date(anoComparar, mesComparar, dia);
  const feriasNoDia = ferias.filter(f => {
    const inicio = new Date(f.data_inicio);
    const fim = new Date(f.data_fim);
    return dataAtual >= inicio && dataAtual <= fim;
  });

  feriasNoDia.forEach(f => {
    const badge = document.createElement('span');
    badge.className = 'ferias-badge';
    const colaboradorIndex = colaboradores.findIndex(c => c.id === f.colaborador_id);
    badge.style.backgroundColor = coresColaboradores[colaboradorIndex % coresColaboradores.length];
    badge.textContent = f.colaborador_nome.split(' ')[0];
    badge.title = `${f.colaborador_nome} - ${f.tipo_ferias}`;
    badge.onclick = () => mostrarDetalhesFerias(f);
    divDia.appendChild(badge);
  });

  return divDia;
}

function renderizarLegenda() {
  const legenda = document.getElementById('legendaColaboradores');
  legenda.innerHTML = '';

  colaboradores.forEach((colab, index) => {
    const item = document.createElement('div');
    item.className = 'legenda-item';

    const cor = document.createElement('div');
    cor.className = 'legenda-cor';
    cor.style.backgroundColor = coresColaboradores[index % coresColaboradores.length];

    const nome = document.createElement('span');
    nome.textContent = colab.nome;

    item.appendChild(cor);
    item.appendChild(nome);
    legenda.appendChild(item);
  });
}

function mostrarDetalhesFerias(feria) {
  const detalhes = `
    Colaborador: ${feria.colaborador_nome}
    Cargo: ${feria.cargo}
    Período: ${formatarData(feria.data_inicio)} a ${formatarData(feria.data_fim)}
    Dias: ${feria.quantidade_dias}
    Tipo: ${feria.tipo_ferias}
    Status: ${feria.status}
    ${feria.observacoes ? '\nObservações: ' + feria.observacoes : ''}
  `;
  alert(detalhes);
}

function mesAnterior() {
  mesAtual--;
  if (mesAtual < 0) {
    mesAtual = 11;
    anoAtual--;
  }
  renderizarCalendario();
}

function mesProximo() {
  mesAtual++;
  if (mesAtual > 11) {
    mesAtual = 0;
    anoAtual++;
  }
  renderizarCalendario();
}

// Filtrar por ano
async function filtrarAno() {
  anoFiltro = parseInt(document.getElementById('anoFilter').value);
  anoAtual = anoFiltro;
  mesAtual = 0;
  await carregarDados();
  renderizarCalendario();
  loadFeriasList();
}

// Tabs
function showTab(tabName) {
  // Remover active de todos
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

  // Adicionar active no selecionado
  event.target.classList.add('active');
  document.getElementById(`tab-${tabName}`).classList.add('active');
}

// Lista de férias
async function loadFeriasList() {
  const tbody = document.getElementById('feriasTableBody');
  tbody.innerHTML = '';

  ferias.forEach(f => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${f.colaborador_nome}</td>
      <td>${f.cargo}</td>
      <td>${formatarData(f.data_inicio)}</td>
      <td>${formatarData(f.data_fim)}</td>
      <td>${f.quantidade_dias}</td>
      <td>${f.tipo_ferias}</td>
      <td><span class="status-badge status-${f.status.toLowerCase().replace(' ', '-')}">${f.status}</span></td>
      <td>
        <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.9em;" onclick="editarFerias(${f.id})">Editar</button>
        <button class="btn btn-danger" style="padding: 6px 12px; font-size: 0.9em;" onclick="deletarFerias(${f.id})">Deletar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Lista de colaboradores
async function loadColaboradoresList() {
  const tbody = document.getElementById('colaboradoresTableBody');
  tbody.innerHTML = '';

  colaboradores.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${c.nome}</td>
      <td>${c.cargo}</td>
      <td>${formatarData(c.data_admissao)}</td>
      <td>${c.email || '-'}</td>
      <td>${c.dias_ferias_ano}</td>
      <td>${c.dias_extras}</td>
      <td>
        <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.9em; margin-right: 5px;" onclick="verDiasDisponiveis(${c.id})">Ver Dias</button>
        <button class="btn btn-danger" style="padding: 6px 12px; font-size: 0.9em;" onclick="removerColaborador(${c.id}, '${c.nome}')">Remover</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Modals
function openModalFerias(isEdit = false) {
  document.getElementById('modalFerias').style.display = 'block';

  // Só resetar o form se não for edição
  if (!isEdit) {
    document.getElementById('formFerias').reset();
    document.getElementById('ano_referencia').value = anoFiltro;
    feriasEditando = null;
  }

  // Atualizar título do modal
  const titulo = isEdit ? 'Editar Férias' : 'Adicionar Férias';
  document.getElementById('modalFeriasTitle').textContent = titulo;
}

function closeModalFerias() {
  document.getElementById('modalFerias').style.display = 'none';
  feriasEditando = null;
}

function openModalColaborador() {
  document.getElementById('modalColaborador').style.display = 'block';
  document.getElementById('formColaborador').reset();
}

function closeModalColaborador() {
  document.getElementById('modalColaborador').style.display = 'none';
}

function openModalDiasExtras() {
  document.getElementById('modalDiasExtras').style.display = 'block';
  document.getElementById('formDiasExtras').reset();
}

function closeModalDiasExtras() {
  document.getElementById('modalDiasExtras').style.display = 'none';
}

// Preencher selects
function preencherSelectColaboradores() {
  const selects = ['colaborador_id', 'colaborador_id_extras'];

  selects.forEach(selectId => {
    const select = document.getElementById(selectId);
    select.innerHTML = '<option value="">Selecione...</option>';

    colaboradores.forEach(c => {
      const option = document.createElement('option');
      option.value = c.id;
      option.textContent = `${c.nome} - ${c.cargo}`;
      select.appendChild(option);
    });
  });
}

// Calcular dias automaticamente
function calcularDias() {
  const tipo = document.getElementById('tipo_ferias').value;
  const qtdInput = document.getElementById('quantidade_dias');

  const dias = {
    'Férias Completas (30 dias)': 30,
    'Primeira Parcela (15 dias)': 15,
    'Segunda Parcela (15 dias)': 15,
    'Primeira Parcela (20 dias)': 20,
    'Segunda Parcela (10 dias)': 10
  };

  if (dias[tipo]) {
    qtdInput.value = dias[tipo];
  }
}

// Calcular dias entre datas
function calcularDiasEntreDatas() {
  const dataInicio = document.getElementById('data_inicio').value;
  const dataFim = document.getElementById('data_fim').value;

  if (dataInicio && dataFim) {
    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);

    // Calcular diferença em dias
    const diffTime = Math.abs(fim - inicio);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 para incluir o último dia

    document.getElementById('quantidade_dias').value = diffDays;
  }
}

// Ajustar dias com botões +/-
function ajustarDias(incremento) {
  const input = document.getElementById('quantidade_dias');
  let valorAtual = parseInt(input.value) || 0;
  let novoValor = valorAtual + incremento;

  // Não permitir valores menores que 1
  if (novoValor < 1) novoValor = 1;

  input.value = novoValor;
}

// Salvar férias
async function salvarFerias(event) {
  event.preventDefault();

  const dados = {
    colaborador_id: parseInt(document.getElementById('colaborador_id').value),
    data_inicio: document.getElementById('data_inicio').value,
    data_fim: document.getElementById('data_fim').value,
    quantidade_dias: parseInt(document.getElementById('quantidade_dias').value),
    tipo_ferias: document.getElementById('tipo_ferias').value,
    ano_referencia: parseInt(document.getElementById('ano_referencia').value),
    status: document.getElementById('status').value,
    observacoes: document.getElementById('observacoes').value
  };

  try {
    const url = feriasEditando ? `/api/ferias/${feriasEditando}` : '/api/ferias';
    const method = feriasEditando ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    });

    const result = await response.json();

    if (!response.ok) {
      alert('Erro: ' + result.error);
      return;
    }

    alert(result.message);
    closeModalFerias();
    await inicializar();
  } catch (error) {
    alert('Erro ao salvar férias: ' + error.message);
  }
}

// Editar férias
async function editarFerias(id) {
  const feria = ferias.find(f => f.id === id);
  if (!feria) return;

  // Definir que está editando ANTES de abrir o modal
  feriasEditando = id;

  // Abrir o modal em modo de edição (não reseta os campos)
  openModalFerias(true);

  // Preencher os campos após um pequeno delay para garantir que o modal está aberto
  setTimeout(() => {
    document.getElementById('colaborador_id').value = feria.colaborador_id;
    document.getElementById('data_inicio').value = feria.data_inicio;
    document.getElementById('data_fim').value = feria.data_fim;
    document.getElementById('quantidade_dias').value = feria.quantidade_dias;
    document.getElementById('tipo_ferias').value = feria.tipo_ferias;
    document.getElementById('ano_referencia').value = feria.ano_referencia;
    document.getElementById('status').value = feria.status;
    document.getElementById('observacoes').value = feria.observacoes || '';
  }, 50);
}

// Deletar férias
async function deletarFerias(id) {
  if (!confirm('Tem certeza que deseja deletar estas férias?')) return;

  try {
    const response = await fetch(`/api/ferias/${id}`, { method: 'DELETE' });
    const result = await response.json();

    if (!response.ok) {
      alert('Erro: ' + result.error);
      return;
    }

    alert(result.message);
    await inicializar();
  } catch (error) {
    alert('Erro ao deletar férias: ' + error.message);
  }
}

// Salvar colaborador
async function salvarColaborador(event) {
  event.preventDefault();

  const dados = {
    nome: document.getElementById('nome').value,
    cargo: document.getElementById('cargo').value,
    setor: 'TI Sistemas',
    data_admissao: document.getElementById('data_admissao').value,
    email: document.getElementById('email').value,
    dias_ferias_ano: parseInt(document.getElementById('dias_ferias_ano').value),
    dias_extras: parseInt(document.getElementById('dias_extras').value)
  };

  try {
    const response = await fetch('/api/colaboradores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    });

    const result = await response.json();

    if (!response.ok) {
      alert('Erro: ' + result.error);
      return;
    }

    alert(result.message);
    closeModalColaborador();
    await inicializar();
  } catch (error) {
    alert('Erro ao salvar colaborador: ' + error.message);
  }
}

// Adicionar dias extras
async function salvarDiasExtras(event) {
  event.preventDefault();

  const colaborador_id = document.getElementById('colaborador_id_extras').value;
  const dias = parseInt(document.getElementById('dias').value);

  try {
    const response = await fetch(`/api/colaboradores/${colaborador_id}/dias-extras`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dias })
    });

    const result = await response.json();

    if (!response.ok) {
      alert('Erro: ' + result.error);
      return;
    }

    alert(result.message);
    closeModalDiasExtras();
    await inicializar();
  } catch (error) {
    alert('Erro ao adicionar dias extras: ' + error.message);
  }
}

// Ver dias disponíveis
async function verDiasDisponiveis(colaboradorId) {
  try {
    const response = await fetch(`/api/ferias/disponivel/${colaboradorId}/${anoFiltro}`);
    const dados = await response.json();

    const mensagem = `
      📊 Dias de Férias - ${anoFiltro}

      Total de dias: ${dados.dias_totais}
      - Dias anuais: ${dados.dias_ferias_ano}
      - Dias extras: ${dados.dias_extras}

      Dias usados: ${dados.dias_usados}
      Dias disponíveis: ${dados.dias_disponiveis}
    `;

    alert(mensagem);
  } catch (error) {
    alert('Erro ao buscar dias disponíveis: ' + error.message);
  }
}

// Remover colaborador
async function removerColaborador(id, nome) {
  if (!confirm(`Tem certeza que deseja remover o colaborador "${nome}"?\n\nIsso irá desativar o colaborador mas manterá suas férias no histórico.`)) {
    return;
  }

  try {
    const response = await fetch(`/api/colaboradores/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (!response.ok) {
      alert('Erro: ' + result.error);
      return;
    }

    alert(result.message);
    await inicializar();
  } catch (error) {
    alert('Erro ao remover colaborador: ' + error.message);
  }
}

// Utilitários
function formatarData(data) {
  if (!data) return '-';
  const d = new Date(data + 'T00:00:00');
  return d.toLocaleDateString('pt-BR');
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
  if (event.target.className === 'modal') {
    event.target.style.display = 'none';
  }
}
