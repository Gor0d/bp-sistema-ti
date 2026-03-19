const db = require('../database/database');

const sistemasController = {
  // Listar todos os sistemas
  getAll: (req, res) => {
    const sql = 'SELECT * FROM sistemas ORDER BY categoria, nome_sistema ASC';
    db.all(sql, [], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ sistemas: rows });
    });
  },

  // Buscar sistema por ID
  getById: (req, res) => {
    const sql = 'SELECT * FROM sistemas WHERE id = ?';
    db.get(sql, [req.params.id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Sistema não encontrado' });
      }
      res.json({ sistema: row });
    });
  },

  // Criar novo sistema
  create: (req, res) => {
    const {
      nome_sistema,
      categoria,
      versao_atual,
      versao_disponivel,
      ambiente,
      data_atualizacao,
      status_atualizacao,
      observacoes,
      changelog,
      responsavel,
      critica_atualizacao
    } = req.body;

    const sql = `
      INSERT INTO sistemas (
        nome_sistema, categoria, versao_atual, versao_disponivel, ambiente,
        data_atualizacao, status_atualizacao, observacoes, changelog, responsavel, critica_atualizacao
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(
      sql,
      [nome_sistema, categoria, versao_atual, versao_disponivel, ambiente, data_atualizacao, status_atualizacao, observacoes, changelog, responsavel, critica_atualizacao],
      function (err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
          message: 'Sistema criado com sucesso',
          id: this.lastID
        });
      }
    );
  },

  // Atualizar sistema
  update: (req, res) => {
    const {
      nome_sistema,
      categoria,
      versao_atual,
      versao_disponivel,
      ambiente,
      data_atualizacao,
      status_atualizacao,
      observacoes,
      changelog,
      responsavel,
      critica_atualizacao
    } = req.body;

    const sql = `
      UPDATE sistemas SET
        nome_sistema = ?,
        categoria = ?,
        versao_atual = ?,
        versao_disponivel = ?,
        ambiente = ?,
        data_atualizacao = ?,
        status_atualizacao = ?,
        observacoes = ?,
        changelog = ?,
        responsavel = ?,
        critica_atualizacao = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    db.run(
      sql,
      [nome_sistema, categoria, versao_atual, versao_disponivel, ambiente, data_atualizacao, status_atualizacao, observacoes, changelog, responsavel, critica_atualizacao, req.params.id],
      function (err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Sistema não encontrado' });
        }
        res.json({ message: 'Sistema atualizado com sucesso' });
      }
    );
  },

  // Deletar sistema
  delete: (req, res) => {
    const sql = 'DELETE FROM sistemas WHERE id = ?';
    db.run(sql, [req.params.id], function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Sistema não encontrado' });
      }
      res.json({ message: 'Sistema deletado com sucesso' });
    });
  },

  // Estatísticas
  getStats: (req, res) => {
    const sqlTotal = 'SELECT COUNT(*) as total FROM sistemas';
    const sqlPorCategoria = 'SELECT categoria, COUNT(*) as quantidade FROM sistemas GROUP BY categoria';
    const sqlPorStatus = 'SELECT status_atualizacao, COUNT(*) as quantidade FROM sistemas GROUP BY status_atualizacao';
    const sqlDesatualizados = 'SELECT COUNT(*) as total FROM sistemas WHERE versao_atual != versao_disponivel AND versao_disponivel IS NOT NULL AND versao_disponivel != ""';

    db.get(sqlTotal, [], (err, total) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.all(sqlPorCategoria, [], (err, porCategoria) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        db.all(sqlPorStatus, [], (err, porStatus) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          db.get(sqlDesatualizados, [], (err, desatualizados) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }

            res.json({
              total_sistemas: total.total,
              sistemas_desatualizados: desatualizados.total,
              por_categoria: porCategoria,
              por_status: porStatus
            });
          });
        });
      });
    });
  }
};

module.exports = sistemasController;
