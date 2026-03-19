const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'projetos.db');
const db = new sqlite3.Database(dbPath);

const projExemplo = [
  {
    nome_projeto: 'Implantação MV Soul - Módulos Novos',
    descricao: 'Implantação de novos módulos do Soul MV conforme roadmap 2024',
    responsavel: 'João Silva',
    status: 'Em Andamento',
    prioridade: 'Crítica',
    data_inicio: '2024-01-15',
    data_prevista: '2024-12-31',
    progresso: 45,
    categoria: 'Sistemas',
    equipe: 'TI, MV, Operações',
    orcamento: 500000
  },
  {
    nome_projeto: 'Atualização Infraestrutura de Rede',
    descricao: 'Upgrade de switches e roteadores para aumentar performance',
    responsavel: 'Maria Santos',
    status: 'Em Andamento',
    prioridade: 'Alta',
    data_inicio: '2024-02-01',
    data_prevista: '2024-11-30',
    progresso: 70,
    categoria: 'Infraestrutura',
    equipe: 'Infraestrutura, Redes',
    orcamento: 250000
  },
  {
    nome_projeto: 'Migração para Cloud Storage',
    descricao: 'Migração de arquivos e backups para cloud com redundância',
    responsavel: 'Carlos Mendes',
    status: 'Planejamento',
    prioridade: 'Média',
    data_inicio: '2024-12-01',
    data_prevista: '2025-06-30',
    progresso: 10,
    categoria: 'Infraestrutura',
    equipe: 'TI, Cloud Team',
    orcamento: 180000
  },
  {
    nome_projeto: 'Sistema de BI e Dashboards Gerenciais',
    descricao: 'Desenvolvimento de dashboards Power BI para gerência',
    responsavel: 'Ana Paula',
    status: 'Em Andamento',
    prioridade: 'Alta',
    data_inicio: '2024-03-01',
    data_prevista: '2024-12-15',
    progresso: 60,
    categoria: 'Inteligência de Negócio',
    equipe: 'BI, Desenvolvimento',
    orcamento: 120000
  },
  {
    nome_projeto: 'Renovação Certificados Digitais',
    descricao: 'Renovação de todos os certificados digitais da instituição',
    responsavel: 'Roberto Lima',
    status: 'Concluído',
    prioridade: 'Alta',
    data_inicio: '2024-10-01',
    data_prevista: '2024-11-20',
    progresso: 100,
    categoria: 'Segurança',
    equipe: 'TI, Jurídico',
    orcamento: 5000
  }
];

function criarTabelas() {
  return new Promise((resolve, reject) => {
    const sql1 = `CREATE TABLE IF NOT EXISTS projetos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome_projeto TEXT NOT NULL,
      descricao TEXT,
      responsavel TEXT NOT NULL,
      status TEXT NOT NULL,
      prioridade TEXT NOT NULL,
      data_inicio TEXT,
      data_prevista TEXT,
      data_conclusao TEXT,
      progresso INTEGER DEFAULT 0,
      categoria TEXT,
      equipe TEXT,
      orcamento REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`;

    const sql2 = `CREATE TABLE IF NOT EXISTS atualizacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      projeto_id INTEGER NOT NULL,
      tipo TEXT NOT NULL,
      descricao TEXT NOT NULL,
      autor TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (projeto_id) REFERENCES projetos (id) ON DELETE CASCADE
    )`;

    db.run(sql1, (err) => {
      if (err) {
        reject(err);
      } else {
        console.log('✅ Tabela projetos criada');
        db.run(sql2, (e2) => {
          if (e2) {
            reject(e2);
          } else {
            console.log('✅ Tabela atualizações criada\n');
            resolve();
          }
        });
      }
    });
  });
}

async function popularDados() {
  console.log('==================================================');
  console.log('📋 Iniciando população de projetos');
  console.log('==================================================\n');

  try {
    await criarTabelas();
  } catch (e) {
    console.error('❌ Erro:', e.message);
    return;
  }

  const sql = `INSERT INTO projetos (nome_projeto, descricao, responsavel, status, prioridade, data_inicio, data_prevista, progresso, categoria, equipe, orcamento)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  let contador = 0;

  for (const p of projExemplo) {
    await new Promise((r) => {
      db.run(sql, [p.nome_projeto, p.descricao, p.responsavel, p.status, p.prioridade, p.data_inicio, p.data_prevista, p.progresso, p.categoria, p.equipe, p.orcamento], function (err) {
        if (err) {
          console.error(`❌ Erro:`, err.message);
        } else {
          contador++;
          console.log(`✅ Projeto ${contador} inserido: ${p.nome_projeto}`);
          db.run('INSERT INTO atualizacoes (projeto_id, tipo, descricao, autor) VALUES (?, ?, ?, ?)',
            [this.lastID, 'criacao', `Projeto criado`, p.responsavel]);
        }
        r();
      });
    });
  }

  console.log(`\n🎉 ${contador} projetos inseridos com sucesso\n`);
  db.close();
}

popularDados();
