const PORTAS = {
  contratos: 4046,
  versoes: 4047,
  projetos: 4048,
  ferias: 4049,
  demandas: 4050
};

function obterBaseUrl(porta) {
  const protocolo = window.location.protocol || 'http:';
  const host = window.location.hostname || 'localhost';
  return `${protocolo}//${host}:${porta}`;
}

function abrirSistema(sistema) {
  const porta = PORTAS[sistema];
  if (!porta) {
    alert('Sistema não encontrado.');
    return;
  }

  const token = getToken();
  const usuario = getUsuario();

  if (!token || !usuario) {
    alert('Erro: usuário não autenticado.');
    logout();
    return;
  }

  window.open(obterBaseUrl(porta), '_blank');
}

const sistemasInfo = {
  contratos: {
    nome: 'Contratos HAB-CMAB',
    descricao: 'Sistema de gestão e controle de contratos',
    icone: '📋',
    registros: 106
  },
  versoes: {
    nome: 'Versões ERPs',
    descricao: 'Monitoramento de versões MV Soul e integrações',
    icone: '🔄',
    registros: 17
  },
  projetos: {
    nome: 'Monitoramento de Projetos',
    descricao: 'Acompanhamento de projetos em tempo real',
    icone: '📊',
    registros: 5
  },
  ferias: {
    nome: 'Calendário de Férias',
    descricao: 'Planejamento de férias TI Sistemas',
    icone: '📅',
    registros: 10
  },
  demandas: {
    nome: 'Demandas Kanban',
    descricao: 'Gestão visual de tarefas e projetos',
    icone: '✅',
    registros: 51
  }
};
