const db = require('../database/database');

const contratosController = {
  // Listar todos os contratos
  getAll: (req, res) => {
    const sql = 'SELECT * FROM contratos ORDER BY empresa ASC';
    db.all(sql, [], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ contratos: rows });
    });
  },

  // Buscar contrato por ID
  getById: (req, res) => {
    const sql = 'SELECT * FROM contratos WHERE id = ?';
    db.get(sql, [req.params.id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Contrato não encontrado' });
      }
      res.json({ contrato: row });
    });
  },

  // Criar novo contrato
  create: (req, res) => {
    const {
      cnpj,
      empresa,
      software,
      valor,
      pagamento,
      segmento,
      contrato,
      grau_contrato,
      renovacao,
      distrato_contrato,
      status_produto
    } = req.body;

    const sql = `
      INSERT INTO contratos (
        cnpj, empresa, software, valor, pagamento, segmento,
        contrato, grau_contrato, renovacao, distrato_contrato, status_produto
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(
      sql,
      [cnpj, empresa, software, valor, pagamento, segmento, contrato, grau_contrato, renovacao, distrato_contrato, status_produto],
      function (err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
          message: 'Contrato criado com sucesso',
          id: this.lastID
        });
      }
    );
  },

  // Atualizar contrato
  update: (req, res) => {
    const {
      cnpj,
      empresa,
      software,
      valor,
      pagamento,
      segmento,
      contrato,
      grau_contrato,
      renovacao,
      distrato_contrato,
      status_produto
    } = req.body;

    const sql = `
      UPDATE contratos SET
        cnpj = ?,
        empresa = ?,
        software = ?,
        valor = ?,
        pagamento = ?,
        segmento = ?,
        contrato = ?,
        grau_contrato = ?,
        renovacao = ?,
        distrato_contrato = ?,
        status_produto = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    db.run(
      sql,
      [cnpj, empresa, software, valor, pagamento, segmento, contrato, grau_contrato, renovacao, distrato_contrato, status_produto, req.params.id],
      function (err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Contrato não encontrado' });
        }
        res.json({ message: 'Contrato atualizado com sucesso' });
      }
    );
  },

  // Deletar contrato
  delete: (req, res) => {
    const sql = 'DELETE FROM contratos WHERE id = ?';
    db.run(sql, [req.params.id], function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Contrato não encontrado' });
      }
      res.json({ message: 'Contrato deletado com sucesso' });
    });
  },

  // Estatísticas
  getStats: (req, res) => {
    const sqlTotal = 'SELECT COUNT(*) as total FROM contratos';
    const sqlValorTotal = 'SELECT SUM(valor) as valor_total FROM contratos';
    const sqlPorSegmento = 'SELECT segmento, COUNT(*) as quantidade FROM contratos GROUP BY segmento';

    db.get(sqlTotal, [], (err, total) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.get(sqlValorTotal, [], (err, valorTotal) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        db.all(sqlPorSegmento, [], (err, porSegmento) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          res.json({
            total_contratos: total.total,
            valor_total: valorTotal.valor_total || 0,
            por_segmento: porSegmento
          });
        });
      });
    });
  }
};

module.exports = contratosController;
