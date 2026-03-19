const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'contratos.db');
const db = new sqlite3.Database(dbPath);

const dadosExemplo = [
  {
    cnpj: '17.327.623/0001-76',
    empresa: 'Ágil',
    software: 'I M Ribeiro software (Isaque) terceiro',
    valor: 10842.95,
    pagamento: 'Mensal',
    segmento: 'Sistemas',
    contrato: 'Anual',
    grau_contrato: 'GRAU 1',
    renovacao: '',
    distrato_contrato: '',
    status_produto: 'Implantado'
  },
  {
    cnpj: '05.555.382/0001-33',
    empresa: 'Alura',
    software: 'Plataforma de treinamento equipe TI',
    valor: 15810.00,
    pagamento: 'Mensal',
    segmento: 'Compliance',
    contrato: 'Anual',
    grau_contrato: 'GRAU 3',
    renovacao: '',
    distrato_contrato: '',
    status_produto: 'Implantado'
  },
  {
    cnpj: '22.546.577/0001-36',
    empresa: 'AVEERE',
    software: 'Consultoria em informática',
    valor: 9092.43,
    pagamento: 'Mensal',
    segmento: 'Infraestrutura',
    contrato: 'Mensal',
    grau_contrato: 'GRAU 1',
    renovacao: 'Automatica',
    distrato_contrato: '',
    status_produto: 'Implantado'
  },
  {
    cnpj: '22.546.577/0001-36',
    empresa: 'AVEERE',
    software: 'Storage Cloud',
    valor: 4500.00,
    pagamento: 'Mensal',
    segmento: 'Infraestrutura',
    contrato: 'Mensal',
    grau_contrato: 'GRAU 1',
    renovacao: 'Automatica',
    distrato_contrato: '',
    status_produto: 'Implantado'
  }
];

function criarTabela() {
  return new Promise((resolve, reject) => {
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS contratos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cnpj TEXT NOT NULL,
        empresa TEXT NOT NULL,
        software TEXT NOT NULL,
        valor REAL NOT NULL,
        pagamento TEXT NOT NULL,
        segmento TEXT NOT NULL,
        contrato TEXT NOT NULL,
        grau_contrato TEXT NOT NULL,
        renovacao TEXT,
        distrato_contrato TEXT,
        status_produto TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    db.run(createTableSQL, (err) => {
      if (err) {
        reject(err);
      } else {
        console.log('✅ Tabela de contratos criada ou já existe.\n');
        resolve();
      }
    });
  });
}

async function popularDados() {
  console.log('Iniciando população do banco de dados...\n');

  try {
    await criarTabela();
  } catch (err) {
    console.error('❌ Erro ao criar tabela:', err.message);
    return;
  }

  const sql = `
    INSERT INTO contratos (
      cnpj, empresa, software, valor, pagamento, segmento,
      contrato, grau_contrato, renovacao, distrato_contrato, status_produto
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  let contador = 0;

  dadosExemplo.forEach((contrato, index) => {
    db.run(
      sql,
      [
        contrato.cnpj,
        contrato.empresa,
        contrato.software,
        contrato.valor,
        contrato.pagamento,
        contrato.segmento,
        contrato.contrato,
        contrato.grau_contrato,
        contrato.renovacao || null,
        contrato.distrato_contrato || null,
        contrato.status_produto
      ],
      function (err) {
        if (err) {
          console.error(`❌ Erro ao inserir ${contrato.empresa}:`, err.message);
        } else {
          contador++;
          console.log(`✅ Contrato ${contador} inserido: ${contrato.empresa} - ${contrato.software}`);
        }

        if (index === dadosExemplo.length - 1) {
          console.log(`\n🎉 População concluída! ${contador} contratos inseridos com sucesso.`);
          db.close((err) => {
            if (err) {
              console.error('Erro ao fechar banco:', err.message);
            } else {
              console.log('Banco de dados fechado.\n');
            }
          });
        }
      }
    );
  });
}

popularDados();
