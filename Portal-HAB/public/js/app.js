// Sistema de navegação entre aplicações

const PORTAS = {
  'contratos': 3000,
  'versoes': 3001,
  'projetos': 3002,
  'ferias': 3003,
  'demandas': 3004
};

function abrirSistema(sistema) {
  const porta = PORTAS[sistema];
  if (!porta) {
    alert('Sistema não encontrado!');
    return;
  }

  // Obter token para passar para o outro sistema
  const token = getToken();
  const usuario = getUsuario();

  if (!token || !usuario) {
    alert('Erro: usuário não autenticado!');
    logout();
    return;
  }

  // Passar token via localStorage (já está salvo)
  // Abrir sistema em nova aba
  const url = `http://localhost:${porta}`;
  window.open(url, '_blank');
}

// Informações dos sistemas
const sistemasInfo = {
  'contratos': {
    nome: 'Contratos HAB-CMAB',
    descricao: 'Sistema de gestão e controle de contratos',
    icone: '📋',
    registros: 106
  },
  'versoes': {
    nome: 'Versões ERPs',
    descricao: 'Monitoramento de versões MV Soul e integrações',
    icone: '🔄',
    registros: 17
  },
  'projetos': {
    nome: 'Monitoramento de Projetos',
    descricao: 'Acompanhamento de projetos em tempo real',
    icone: '📊',
    registros: 5
  },
  'ferias': {
    nome: 'Calendário de Férias',
    descricao: 'Planejamento de férias TI Sistemas',
    icone: '📅',
    registros: 10
  }
};
