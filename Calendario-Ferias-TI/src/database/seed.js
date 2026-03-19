const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'ferias.db');
const db = new sqlite3.Database(dbPath);

async function seed() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Limpar dados existentes
      db.run('DELETE FROM ferias');
      db.run('DELETE FROM colaboradores');
      db.run('DELETE FROM usuarios');

      // Criar usuário admin
      const senhaHash = bcrypt.hashSync('admin123', 10);
      db.run(`INSERT INTO usuarios (nome, email, senha, permissao)
              VALUES (?, ?, ?, ?)`,
        ['Administrador RH', 'admin@hospital.com', senhaHash, 'admin']
      );

      // Colaboradores de TI Sistemas
      const colaboradores = [
        ['João Silva', 'Analista de Sistemas', 'TI Sistemas', '2020-01-15', 'joao.silva@hospital.com'],
        ['Maria Santos', 'Desenvolvedora', 'TI Sistemas', '2019-03-20', 'maria.santos@hospital.com'],
        ['Pedro Oliveira', 'Coordenador de TI', 'TI Sistemas', '2018-07-10', 'pedro.oliveira@hospital.com'],
        ['Ana Costa', 'Analista de Suporte', 'TI Sistemas', '2021-02-01', 'ana.costa@hospital.com'],
        ['Carlos Ferreira', 'DBA', 'TI Sistemas', '2019-11-15', 'carlos.ferreira@hospital.com'],
        ['Juliana Alves', 'Analista de Sistemas', 'TI Sistemas', '2020-06-20', 'juliana.alves@hospital.com'],
        ['Roberto Lima', 'Desenvolvedor Senior', 'TI Sistemas', '2017-09-05', 'roberto.lima@hospital.com'],
        ['Fernanda Rocha', 'Analista de Infraestrutura', 'TI Sistemas', '2021-08-10', 'fernanda.rocha@hospital.com']
      ];

      const stmtColab = db.prepare(`INSERT INTO colaboradores
        (nome, cargo, setor, data_admissao, email, dias_ferias_ano, dias_extras)
        VALUES (?, ?, ?, ?, ?, 30, 0)`);

      colaboradores.forEach(colab => {
        stmtColab.run(colab);
      });
      stmtColab.finalize();

      // Férias de exemplo para 2025
      const ferias2025 = [
        // João Silva - 30 dias divididos
        [1, '2025-01-10', '2025-01-24', 15, 'Primeira Parcela (15 dias)', 2025, 'Aprovada'],
        [1, '2025-07-01', '2025-07-15', 15, 'Segunda Parcela (15 dias)', 2025, 'Planejada'],

        // Maria Santos - 30 dias corridos
        [2, '2025-02-03', '2025-03-04', 30, 'Férias Completas (30 dias)', 2025, 'Aprovada'],

        // Pedro Oliveira - 30 dias + 5 extras
        [3, '2025-06-15', '2025-07-19', 35, 'Férias + Dias Extras', 2025, 'Planejada'],

        // Ana Costa - 15 dias
        [4, '2025-03-10', '2025-03-24', 15, 'Primeira Parcela (15 dias)', 2025, 'Planejada'],

        // Carlos Ferreira - 30 dias
        [5, '2025-08-01', '2025-08-30', 30, 'Férias Completas (30 dias)', 2025, 'Planejada'],

        // Juliana Alves - 20 dias
        [6, '2025-04-07', '2025-04-26', 20, 'Primeira Parcela (20 dias)', 2025, 'Planejada'],
        [6, '2025-12-20', '2025-12-29', 10, 'Segunda Parcela (10 dias)', 2025, 'Planejada'],

        // Roberto Lima - 30 dias
        [7, '2025-09-01', '2025-09-30', 30, 'Férias Completas (30 dias)', 2025, 'Planejada'],

        // Fernanda Rocha - 15 dias
        [8, '2025-05-05', '2025-05-19', 15, 'Primeira Parcela (15 dias)', 2025, 'Planejada']
      ];

      const stmtFerias = db.prepare(`INSERT INTO ferias
        (colaborador_id, data_inicio, data_fim, quantidade_dias, tipo_ferias, ano_referencia, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)`);

      ferias2025.forEach(feria => {
        stmtFerias.run(feria);
      });
      stmtFerias.finalize(() => {
        console.log('✅ Dados de exemplo inseridos:');
        console.log('   - 8 colaboradores de TI Sistemas');
        console.log('   - 10 períodos de férias para 2025');
        console.log('   - Usuário admin: admin@hospital.com / admin123');
        resolve();
      });
    });
  });
}

if (require.main === module) {
  seed()
    .then(() => {
      console.log('\n✅ Seed concluído com sucesso!');
      db.close();
    })
    .catch((err) => {
      console.error('❌ Erro no seed:', err);
      db.close();
    });
}

module.exports = { seed };
