/**
 * Seed: Demandas do portfólio TI Sistemas — HAB
 * Fonte: Justificativa de Contratação de Desenvolvedor — Março/2026
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'demandas.db');
const db = new sqlite3.Database(dbPath);

const demandas = [
  // ── ISAQUE — Suporte/Manutenção (Em Progresso) ─────────────────────────
  {
    titulo: 'Hope Caixa',
    descricao: 'Controles de recebimentos no Caixa Geral do hospital',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'delphi,legado,caixa,financeiro',
    tempo_estimado: null
  },
  {
    titulo: 'Sistemas Hope',
    descricao: 'Pacote de sistemas antigos de gestão hospitalar',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'delphi,legado,suporte',
    tempo_estimado: null
  },
  {
    titulo: 'Atendimento Ágil',
    descricao: 'Confirmação de agendamentos via aplicativo Meu Hospital Belém',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'delphi,legado,agendamento',
    tempo_estimado: null
  },
  {
    titulo: 'Health Quality',
    descricao: 'Jornada do Paciente no PS; monitoramento de transferências; cadastros de produtos; etiquetas Oncologia; painéis de cirurgias; páginas PEP; formulários de auditoria',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'php,javascript,legado,pep,oncologia,ps',
    tempo_estimado: null
  },
  {
    titulo: 'Personal Management',
    descricao: 'Débitos de funcionários (Conta Corrente); controle de refeições; rotinas de faturamento e tesouraria para remessas e notas fiscais',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'php,javascript,faturamento,tesouraria',
    tempo_estimado: null
  },
  {
    titulo: 'Consulta GS',
    descricao: 'Consulta de mensalidades e contratos dos pacientes PROASA',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'delphi,proasa,consulta',
    tempo_estimado: null
  },
  {
    titulo: 'Print Label',
    descricao: 'Emissão de etiquetas para dispensação de materiais e medicamentos (farmácias central e satélites)',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'delphi,farmácia,etiquetas',
    tempo_estimado: null
  },
  {
    titulo: 'Controle de Sobreavisos',
    descricao: 'Controle da agenda de sobreaviso dos médicos',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'php,javascript,médicos,agenda',
    tempo_estimado: null
  },
  {
    titulo: 'Transmitter REINF',
    descricao: 'Concentração das notas de Belém e Manaus e envio ao e-Cacic',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'delphi,reinf,fiscal,e-cacic',
    tempo_estimado: null
  },
  {
    titulo: 'Lança MAT/MED',
    descricao: 'Manutenção de lançamento ágil de itens nas contas de pacientes',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'delphi,materiais,medicamentos,contas',
    tempo_estimado: null
  },
  {
    titulo: 'Controle de Recibos',
    descricao: 'Emissão de recibos para pacientes e/ou médicos; integração com Hope Caixa',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'delphi,recibos,financeiro',
    tempo_estimado: null
  },
  {
    titulo: 'Controle de Pesquisas',
    descricao: 'Formulários de pesquisa de satisfação por setor/atendimento',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'php,javascript,pesquisa,satisfação',
    tempo_estimado: null
  },
  {
    titulo: 'Controle RPS',
    descricao: 'Envio em lote de RPS pendentes por erros de cadastro ou serviços',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'delphi,rps,fiscal',
    tempo_estimado: null
  },
  {
    titulo: 'Controle Consignados',
    descricao: 'Geração de planilhas para faturamento sobre consignados',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'delphi,consignados,faturamento',
    tempo_estimado: null
  },
  {
    titulo: 'GCM — Gestão OPME',
    descricao: 'Gestão dos processos de faturamento e documentações de atendimentos com OPME',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'delphi,opme,faturamento',
    tempo_estimado: null
  },
  {
    titulo: 'Protocolo',
    descricao: 'Protocolo de contas hospitalares e gerenciamento do faturamento',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'delphi,protocolo,faturamento',
    tempo_estimado: null
  },
  {
    titulo: 'Pesquisas de Satisfação',
    descricao: 'Disponibilização de formulários por recepção/setor, funcionário e atendimentos',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'php,javascript,satisfação,formulários',
    tempo_estimado: null
  },

  // ── ISAQUE — Desenvolvimento em Andamento ───────────────────────────────
  {
    titulo: 'Recebimentos Infinity',
    descricao: 'Mapeamento e implementação das rotinas de baixa de contas ambulatoriais no Soul MV (totem Infinity)',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'A Fazer',
    tags: 'oracle,soul-mv,ambulatorial,totem',
    tempo_estimado: null
  },

  // ── ISAQUE — PAUSADOS (Backlog) ─────────────────────────────────────────
  {
    titulo: 'Belém Médicos',
    descricao: 'Aplicativo Android/iOS para notificações de pareceres médicos (sobreaviso). PAUSADO: aguardando disponibilidade.',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Backlog',
    tags: 'delphi,php,javascript,mobile,android,ios,sobreaviso',
    tempo_estimado: null
  },
  {
    titulo: 'CRR — Controle de Remessas',
    descricao: 'Gerenciamento de recebimentos das remessas de cobrança enviadas aos convênios. PAUSADO: em levantamento e documentação.',
    responsavel: 'Isaque',
    prioridade: 'Alta',
    status: 'Backlog',
    tags: 'php,javascript,convênios,cobrança,remessas',
    tempo_estimado: null
  },
  {
    titulo: 'Pronto Exame',
    descricao: 'Confirmação de atendimentos na recepção do Laboratório. PAUSADO: em fase de estudos.',
    responsavel: 'Isaque',
    prioridade: 'Media',
    status: 'Backlog',
    tags: 'delphi,laboratório,atendimento,recepção',
    tempo_estimado: null
  },

  // ── ISAQUE — Projetos Futuros (Backlog) ─────────────────────────────────
  {
    titulo: 'Integração Estacionamento — Hope Caixa',
    descricao: 'Integração dos pagamentos do estacionamento com o Hope Caixa',
    responsavel: 'Isaque',
    prioridade: 'Baixa',
    status: 'Backlog',
    tags: 'delphi,estacionamento,financeiro,futuro',
    tempo_estimado: null
  },
  {
    titulo: 'Módulo Solicitação de Refeições — Nutrição',
    descricao: 'Módulo de solicitação de refeições para pacientes em geral (NUTRIÇÃO)',
    responsavel: 'Isaque',
    prioridade: 'Baixa',
    status: 'Backlog',
    tags: 'nutrição,refeições,pacientes,futuro',
    tempo_estimado: null
  },
  {
    titulo: 'Controle Dispensação Oncologia — Farmácia',
    descricao: 'Controle de dispensação de medicamentos para pacientes da Oncologia (FARMÁCIA)',
    responsavel: 'Isaque',
    prioridade: 'Baixa',
    status: 'Backlog',
    tags: 'farmácia,oncologia,medicamentos,futuro',
    tempo_estimado: null
  },

  // ── THIAGO — Desenvolvimento ────────────────────────────────────────────
  {
    titulo: 'Sistema de Agendamento',
    descricao: 'Sistema/módulo de agendamento de consultas e exames',
    responsavel: 'Thiago',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'agendamento,consultas,exames,desenvolvimento',
    tempo_estimado: null
  },
  {
    titulo: 'Integração de Laudos',
    descricao: 'Integração com sistemas de laudos médicos',
    responsavel: 'Thiago',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'laudos,integração,médicos',
    tempo_estimado: null
  },
  {
    titulo: 'Sistema de Controle de Atas',
    descricao: 'Gerenciamento e registro digital de atas institucionais',
    responsavel: 'Thiago',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'atas,institucional,documentação',
    tempo_estimado: null
  },
  {
    titulo: 'Controle de Pactuação',
    descricao: 'Controle e acompanhamento de pactuações assistenciais',
    responsavel: 'Thiago',
    prioridade: 'Media',
    status: 'Em Progresso',
    tags: 'pactuação,assistencial,controle',
    tempo_estimado: null
  },

  // ── THIAGO — Infraestrutura / Integração ────────────────────────────────
  {
    titulo: 'Integração Catraca Hikvision',
    descricao: 'Integração do sistema de controle de acesso com catraca Hikvision',
    responsavel: 'Thiago',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'hikvision,catraca,acesso,infraestrutura',
    tempo_estimado: null
  },
  {
    titulo: 'Integração DRG',
    descricao: 'Integração completa da internação do paciente com o sistema DRG',
    responsavel: 'Thiago',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'drg,internação,integração,sistema',
    tempo_estimado: null
  },
  {
    titulo: 'Gerenciamento de Servidores',
    descricao: 'Administração, manutenção e configuração de servidores institucionais',
    responsavel: 'Thiago',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'servidores,infraestrutura,administração',
    tempo_estimado: null
  },
  {
    titulo: 'Configuração Balancer/Proxy',
    descricao: 'Configuração e gestão de balanceadores de carga e servidores proxy',
    responsavel: 'Thiago',
    prioridade: 'Alta',
    status: 'Em Progresso',
    tags: 'proxy,balancer,infraestrutura,rede',
    tempo_estimado: null
  },

  // ── SEM RESPONSÁVEL — Backlog ────────────────────────────────────────────
  {
    titulo: 'Migração PEP para MVEditor 3.0',
    descricao: 'Conversão e migração de todos os documentos eletrônicos do PEP para a nova versão do MVEditor 3.0. Vinculada ao Projeto GREEN e ao roadmap estratégico do hospital.',
    responsavel: 'A definir',
    prioridade: 'Alta',
    status: 'Backlog',
    tags: 'pep,mveditor,migração,projeto-green',
    tempo_estimado: null
  },
  {
    titulo: 'Otimização Recepção Exames — Lab x Convênios',
    descricao: 'Otimização do fluxo de recepção de exames dos consultórios no laboratório com integração à autorização de convênios. Em análise: verificando solução MV marketplace (Portal de Laboratório sem CNPJ obrigatório).',
    responsavel: 'A definir',
    prioridade: 'Media',
    status: 'Backlog',
    tags: 'laboratório,convênios,exames,mv-marketplace',
    tempo_estimado: null
  },
  {
    titulo: 'Fluxo de Paciente',
    descricao: 'Sistema dedicado ao controle de entrada e saída de pacientes, com impacto direto na gestão assistencial e operacional do hospital.',
    responsavel: 'A definir',
    prioridade: 'Alta',
    status: 'Backlog',
    tags: 'paciente,fluxo,assistencial,controle',
    tempo_estimado: null
  }
];

function inserirDemandas() {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO demandas (titulo, descricao, responsavel, prioridade, status, tags, tempo_estimado, ordem)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.serialize(() => {
      const stmt = db.prepare(sql);
      let ordem = 100; // começar após os existentes

      demandas.forEach((d) => {
        stmt.run(
          d.titulo,
          d.descricao,
          d.responsavel,
          d.prioridade,
          d.status,
          d.tags,
          d.tempo_estimado,
          ordem++,
          (err) => {
            if (err) console.error(`❌ Erro ao inserir "${d.titulo}":`, err.message);
            else console.log(`✅ Inserido: [${d.status}] ${d.titulo} — ${d.responsavel}`);
          }
        );
      });

      stmt.finalize((err) => {
        if (err) reject(err);
        else {
          console.log(`\n✅ ${demandas.length} demandas inseridas com sucesso!`);
          resolve();
        }
      });
    });
  });
}

inserirDemandas()
  .then(() => db.close())
  .catch((err) => {
    console.error('❌ Erro:', err);
    db.close();
  });
