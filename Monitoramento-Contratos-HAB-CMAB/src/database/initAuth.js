const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'contratos.db');
const db = new sqlite3.Database(dbPath);

async function initAuth() {
  return new Promise((resolve, reject) => {
    // Criar tabela de usuários
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      senha TEXT NOT NULL,
      permissao TEXT NOT NULL DEFAULT 'visualizador',
      ativo INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        reject(err);
        return;
      }

      // Criar tabela de auditoria
      db.run(`CREATE TABLE IF NOT EXISTS auditoria (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER,
        usuario_nome TEXT,
        acao TEXT NOT NULL,
        tabela TEXT NOT NULL,
        registro_id INTEGER,
        detalhes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
      )`, (err2) => {
        if (err2) {
          reject(err2);
          return;
        }

        // Criar usuário admin padrão
        const senhaHash = bcrypt.hashSync('admin123', 10);
        db.run(`INSERT OR IGNORE INTO usuarios (nome, email, senha, permissao)
                VALUES (?, ?, ?, ?)`,
          ['Administrador', 'admin@hospital.com', senhaHash, 'admin'],
          (err3) => {
            if (err3 && !err3.message.includes('UNIQUE')) {
              reject(err3);
            } else {
              console.log('✅ Tabelas de autenticação criadas');
              console.log('📧 Usuário admin: admin@hospital.com');
              console.log('🔑 Senha: admin123');
              resolve();
            }
          });
      });
    });
  });
}

// Executar se for chamado diretamente
if (require.main === module) {
  initAuth()
    .then(() => {
      console.log('\n✅ Sistema de autenticação inicializado com sucesso!');
      db.close();
    })
    .catch((err) => {
      console.error('❌ Erro ao inicializar autenticação:', err.message);
      db.close();
    });
}

module.exports = { initAuth };
