const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'versoes.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err.message);
  } else {
    console.log('Conectado ao banco de dados SQLite.');
    initDatabase();
  }
});

function initDatabase() {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS sistemas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome_sistema TEXT NOT NULL,
      categoria TEXT NOT NULL,
      versao_atual TEXT NOT NULL,
      versao_disponivel TEXT,
      ambiente TEXT NOT NULL,
      data_atualizacao TEXT,
      status_atualizacao TEXT NOT NULL,
      observacoes TEXT,
      changelog TEXT,
      responsavel TEXT,
      critica_atualizacao TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.run(createTableSQL, (err) => {
    if (err) {
      console.error('Erro ao criar tabela:', err.message);
    } else {
      console.log('Tabela de sistemas criada ou já existe.');
    }
  });
}

module.exports = db;
