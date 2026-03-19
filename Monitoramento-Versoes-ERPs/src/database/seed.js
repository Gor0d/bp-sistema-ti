const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'versoes.db');
const db = new sqlite3.Database(dbPath);

const sistemasSoulMV = [
  { nome_sistema: 'AUTENTICAD', categoria: 'MV Soul', versao_atual: '2022.0.5-RELEASE', versao_disponivel: '2023.1.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Média', responsavel: 'Equipe TI' },
  { nome_sistema: 'CLASRISCO', categoria: 'MV Soul', versao_atual: '2022.1.4-RELEASE', versao_disponivel: '2023.2.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Alta', responsavel: 'Equipe TI' },
  { nome_sistema: 'DIAGN-LAB', categoria: 'MV Soul', versao_atual: '2022.9.2-RELEASE', versao_disponivel: '2023.10.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Crítica', responsavel: 'Equipe TI' },
  { nome_sistema: 'GLOBALSERV', categoria: 'MV Soul', versao_atual: '2022.2.3-RELEASE', versao_disponivel: '2023.5.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Alta', responsavel: 'Equipe TI' },
  { nome_sistema: 'LIBERTY', categoria: 'MV Soul', versao_atual: '2020.006.09', versao_disponivel: '2023.008.12', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Crítica', responsavel: 'Equipe TI' },
  { nome_sistema: 'PORT', categoria: 'MV Soul', versao_atual: '2022.0.10-RELEASE', versao_disponivel: '2023.1.5-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Baixa', responsavel: 'Equipe TI' },
  { nome_sistema: 'RPWDES', categoria: 'MV Soul', versao_atual: '2022.10.0-RELEASE', versao_disponivel: '2023.12.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Média', responsavel: 'Equipe TI' },
  { nome_sistema: 'RPWEXE', categoria: 'MV Soul', versao_atual: '2022.10.0-RELEASE', versao_disponivel: '2023.12.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Média', responsavel: 'Equipe TI' },
  { nome_sistema: 'SIT-E', categoria: 'MV Soul', versao_atual: '2022.10.0-RELEASE', versao_disponivel: '2023.11.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Alta', responsavel: 'Equipe TI' },
  { nome_sistema: 'SMA-CS', categoria: 'MV Soul', versao_atual: '2022.0.9-RELEASE', versao_disponivel: '2023.1.2-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Baixa', responsavel: 'Equipe TI' },
  { nome_sistema: 'SMA-PEP', categoria: 'MV Soul', versao_atual: '2020.11.25.PATCH-RC5', versao_disponivel: '2023.15.30.RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Crítica', responsavel: 'Equipe TI' },
  { nome_sistema: 'SOULMV-H5', categoria: 'MV Soul', versao_atual: '2022.13.7-RELEASE', versao_disponivel: '2023.20.1-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Alta', responsavel: 'Equipe TI' },
  { nome_sistema: 'SOULMV-INTEGRACAO', categoria: 'MV Soul', versao_atual: '2022.0.0-RELEASE', versao_disponivel: '2023.2.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Crítica', responsavel: 'Equipe TI' },
  { nome_sistema: 'SOULMV-O5', categoria: 'MV Soul', versao_atual: '2022.165.7-RELEASE', versao_disponivel: '2023.200.5-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Alta', responsavel: 'Equipe TI' },
  { nome_sistema: 'SOULMV-PAGU', categoria: 'MV Soul', versao_atual: '2022.1.1-RELEASE', versao_disponivel: '2023.3.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Média', responsavel: 'Equipe TI' },
  { nome_sistema: 'SOULMV-TISS', categoria: 'MV Soul', versao_atual: '2022.4.0-RELEASE', versao_disponivel: '2023.6.2-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Crítica', responsavel: 'Equipe TI' },
  { nome_sistema: 'SOULMV-WI5', categoria: 'MV Soul', versao_atual: '2022.0.2-RELEASE', versao_disponivel: '2023.1.0-RELEASE', ambiente: 'Produção', status_atualizacao: 'Desatualizado', critica_atualizacao: 'Baixa', responsavel: 'Equipe TI' }
];

function criarTabela() {
  return new Promise((resolve, reject) => {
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
      if (err) reject(err);
      else {
        console.log('✅ Tabela de sistemas criada ou já existe.\n');
        resolve();
      }
    });
  });
}

async function popularDados() {
  console.log('==================================================');
  console.log('📋 Iniciando população do banco de versões');
  console.log('==================================================\n');

  try {
    await criarTabela();
  } catch (err) {
    console.error('❌ Erro ao criar tabela:', err.message);
    return;
  }

  const sql = `
    INSERT INTO sistemas (
      nome_sistema, categoria, versao_atual, versao_disponivel, ambiente,
      status_atualizacao, responsavel, critica_atualizacao
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  let contador = 0;

  for (const sistema of sistemasSoulMV) {
    await new Promise((resolve) => {
      db.run(sql, [
        sistema.nome_sistema,
        sistema.categoria,
        sistema.versao_atual,
        sistema.versao_disponivel,
        sistema.ambiente,
        sistema.status_atualizacao,
        sistema.responsavel,
        sistema.critica_atualizacao
      ], function (err) {
        if (err) {
          console.error(`❌ Erro ao inserir ${sistema.nome_sistema}:`, err.message);
        } else {
          contador++;
          console.log(`✅ Sistema ${contador} inserido: ${sistema.nome_sistema}`);
        }
        resolve();
      });
    });
  }

  console.log('\n==================================================');
  console.log(`🎉 População concluída! ${contador} sistemas inseridos`);
  console.log('==================================================\n');

  db.close();
}

popularDados();
