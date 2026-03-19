const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'portal.db');
const db = new sqlite3.Database(dbPath);

// Criar tabelas
db.serialize(() => {
  // Tabela de usuários centralizada
  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    permissao TEXT NOT NULL DEFAULT 'visualizador',
    departamento TEXT DEFAULT 'Geral',
    ativo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Migração: adicionar coluna departamento se tabela já existia
  db.run(`ALTER TABLE usuarios ADD COLUMN departamento TEXT DEFAULT 'Geral'`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Erro ao adicionar coluna departamento:', err.message);
    }
  });

  // Criar usuários padrão
  const senhaHash = bcrypt.hashSync('admin123', 10);

  // Admin principal
  db.run(`INSERT OR IGNORE INTO usuarios (id, nome, email, senha, permissao, departamento)
          VALUES (1, 'Administrador HAB', 'admin@hospital.com', ?, 'admin', 'Administração')`, [senhaHash]);
  db.run(`UPDATE usuarios SET departamento = 'Administração' WHERE id = 1 AND (departamento IS NULL OR departamento = 'Geral')`);

  // T.I Sistemas
  db.run(`INSERT OR IGNORE INTO usuarios (id, nome, email, senha, permissao, departamento)
          VALUES (2, 'T.I Sistemas', 'sistemas@hospital.com', ?, 'admin', 'TI Sistemas')`, [senhaHash]);

  // Infraestrutura
  db.run(`INSERT OR IGNORE INTO usuarios (id, nome, email, senha, permissao, departamento)
          VALUES (3, 'Infraestrutura', 'infra@hospital.com', ?, 'admin', 'Infraestrutura')`, [senhaHash]);

  console.log('✅ Banco de dados centralizado criado');
});

module.exports = db;
