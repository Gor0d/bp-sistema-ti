const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'projetos.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err.message);
  } else {
    console.log('Conectado ao banco de dados SQLite.');
    initDatabase();
  }
});

function initDatabase() {
  // Tabela de Projetos
  const createProjetosTable = `
    CREATE TABLE IF NOT EXISTS projetos (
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
    )
  `;

  // Tabela de Atualizações (Timeline)
  const createAtualizacoesTable = `
    CREATE TABLE IF NOT EXISTS atualizacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      projeto_id INTEGER NOT NULL,
      tipo TEXT NOT NULL,
      descricao TEXT NOT NULL,
      autor TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (projeto_id) REFERENCES projetos (id) ON DELETE CASCADE
    )
  `;

  db.run(createProjetosTable, (err) => {
    if (err) {
      console.error('Erro ao criar tabela projetos:', err.message);
    } else {
      console.log('Tabela de projetos criada ou já existe.');
    }
  });

  db.run(createAtualizacoesTable, (err) => {
    if (err) {
      console.error('Erro ao criar tabela atualizacoes:', err.message);
    } else {
      console.log('Tabela de atualizações criada ou já existe.');
    }
  });
}

module.exports = db;
