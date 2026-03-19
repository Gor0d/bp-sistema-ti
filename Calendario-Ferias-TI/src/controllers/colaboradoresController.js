const db = require('../database/database');

// Listar todos os colaboradores
exports.getAll = (req, res) => {
  db.all('SELECT * FROM colaboradores WHERE ativo = 1 ORDER BY nome', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

// Obter colaborador por ID
exports.getById = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM colaboradores WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Colaborador não encontrado' });
    }
    res.json(row);
  });
};

// Criar novo colaborador
exports.create = (req, res) => {
  const { nome, cargo, setor, data_admissao, email, dias_ferias_ano, dias_extras } = req.body;

  db.run(
    `INSERT INTO colaboradores (nome, cargo, setor, data_admissao, email, dias_ferias_ano, dias_extras)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [nome, cargo, setor || 'TI Sistemas', data_admissao, email, dias_ferias_ano || 30, dias_extras || 0],
    function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.status(201).json({
        id: this.lastID,
        message: 'Colaborador criado com sucesso'
      });
    }
  );
};

// Atualizar colaborador
exports.update = (req, res) => {
  const { id } = req.params;
  const { nome, cargo, setor, data_admissao, email, dias_ferias_ano, dias_extras, ativo } = req.body;

  db.run(
    `UPDATE colaboradores
     SET nome = ?, cargo = ?, setor = ?, data_admissao = ?, email = ?,
         dias_ferias_ano = ?, dias_extras = ?, ativo = ?
     WHERE id = ?`,
    [nome, cargo, setor, data_admissao, email, dias_ferias_ano, dias_extras, ativo, id],
    function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Colaborador não encontrado' });
      }
      res.json({ message: 'Colaborador atualizado com sucesso' });
    }
  );
};

// Deletar colaborador (soft delete)
exports.delete = (req, res) => {
  const { id } = req.params;

  db.run(
    'UPDATE colaboradores SET ativo = 0 WHERE id = ?',
    [id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Colaborador não encontrado' });
      }
      res.json({ message: 'Colaborador removido com sucesso' });
    }
  );
};

// Obter estatísticas
exports.getStats = (req, res) => {
  const stats = {};

  db.get('SELECT COUNT(*) as total FROM colaboradores WHERE ativo = 1', [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    stats.totalColaboradores = row.total;

    db.get(`SELECT SUM(dias_extras) as total FROM colaboradores WHERE ativo = 1`, [], (err2, row2) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }
      stats.totalDiasExtras = row2.total || 0;

      db.get(`SELECT COUNT(*) as total FROM ferias WHERE status = 'Planejada'`, [], (err3, row3) => {
        if (err3) {
          return res.status(500).json({ error: err3.message });
        }
        stats.feriasPlanejadas = row3.total;

        db.get(`SELECT COUNT(*) as total FROM ferias WHERE status = 'Aprovada'`, [], (err4, row4) => {
          if (err4) {
            return res.status(500).json({ error: err4.message });
          }
          stats.feriasAprovadas = row4.total;

          res.json(stats);
        });
      });
    });
  });
};

// Adicionar dias extras a um colaborador
exports.addDiasExtras = (req, res) => {
  const { id } = req.params;
  const { dias } = req.body;

  db.run(
    'UPDATE colaboradores SET dias_extras = dias_extras + ? WHERE id = ?',
    [dias, id],
    function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Colaborador não encontrado' });
      }
      res.json({ message: `${dias} dias extras adicionados com sucesso` });
    }
  );
};
