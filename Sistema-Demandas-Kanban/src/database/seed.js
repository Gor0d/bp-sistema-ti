const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'demandas.db');
const db = new sqlite3.Database(dbPath);

async function seed() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('DELETE FROM comentarios');
      db.run('DELETE FROM historico');
      db.run('DELETE FROM demandas');

      const demandas = [
        // Backlog
        ['Implementar autenticação OAuth', 'Integrar login com Google e Microsoft', 'Diego', 'Alta', 'Backlog', 'backend,segurança', null, null, '8h', 1],
        ['Melhorar performance do dashboard', 'Otimizar queries e adicionar cache', 'Ulisses', 'Media', 'Backlog', 'performance,frontend', null, null, '5h', 2],
        ['Documentar APIs', 'Criar documentação Swagger para todas as APIs', 'Thiago', 'Baixa', 'Backlog', 'documentação', null, null, '4h', 3],

        // A Fazer
        ['Criar relatório de contratos', 'Relatório mensal de contratos vencendo', 'Wilker', 'Alta', 'A Fazer', 'relatório,contratos', '2026-01-15', '2026-01-22', '6h', 1],
        ['Atualizar versão MV Soul', 'Planejar atualização do DIAGN-LAB', 'Emerson', 'Alta', 'A Fazer', 'sistemas,atualização', '2026-01-20', '2026-01-30', '12h', 2],
        ['Bug no calendário de férias', 'Corrigir erro ao editar férias de dezembro', 'Felipe', 'Media', 'A Fazer', 'bug,férias', null, '2026-01-18', '2h', 3],

        // Em Progresso
        ['Migração banco de dados', 'Migrar dados do sistema legado para novo BD', 'Ana Claudia', 'Alta', 'Em Progresso', 'backend,database', '2026-01-10', '2026-01-25', '20h', 1],
        ['Dashboard de métricas', 'Criar dashboard com indicadores de TI', 'Irineu', 'Media', 'Em Progresso', 'frontend,dashboard', '2026-01-12', '2026-01-28', '16h', 2],

        // Em Revisão
        ['Sistema de notificações', 'Implementar notificações push e email', 'Thiago', 'Media', 'Em Revisão', 'backend,notificações', '2026-01-05', '2026-01-15', '10h', 1],

        // Concluído
        ['Backup automático diário', 'Configurar rotina de backup dos bancos', 'Ulisses', 'Alta', 'Concluído', 'infraestrutura,backup', '2025-12-20', '2026-01-10', '4h', 1],
        ['Portal centralizado', 'Criar portal central de acesso aos sistemas', 'Wilker', 'Alta', 'Concluído', 'frontend,portal', '2025-12-15', '2026-01-08', '24h', 2]
      ];

      const stmt = db.prepare(`INSERT INTO demandas
        (titulo, descricao, responsavel, prioridade, status, tags, data_inicio, data_entrega, tempo_estimado, ordem)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

      demandas.forEach(demanda => {
        stmt.run(demanda);
      });

      stmt.finalize(() => {
        console.log('✅ Dados de exemplo inseridos:');
        console.log('   - 11 demandas distribuídas no Kanban');
        console.log('   - 5 colaboradores responsáveis');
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
