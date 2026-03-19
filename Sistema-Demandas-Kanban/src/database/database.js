const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'demandas.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Tabela de demandas
  db.run(`CREATE TABLE IF NOT EXISTS demandas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT,
    responsavel TEXT NOT NULL,
    prioridade TEXT DEFAULT 'Media',
    status TEXT DEFAULT 'Backlog',
    tags TEXT,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_inicio DATE,
    data_entrega DATE,
    tempo_estimado TEXT,
    ordem INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Tabela de comentários
  db.run(`CREATE TABLE IF NOT EXISTS comentarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    demanda_id INTEGER NOT NULL,
    autor TEXT NOT NULL,
    comentario TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (demanda_id) REFERENCES demandas (id) ON DELETE CASCADE
  )`);

  // Tabela de histórico de movimentações
  db.run(`CREATE TABLE IF NOT EXISTS historico (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    demanda_id INTEGER NOT NULL,
    usuario TEXT NOT NULL,
    acao TEXT NOT NULL,
    status_anterior TEXT,
    status_novo TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (demanda_id) REFERENCES demandas (id) ON DELETE CASCADE
  )`);

  console.log('✅ Tabelas criadas com sucesso');
});

module.exports = db;
