const db = require('../database/database');

// Listar todas as férias
exports.getAll = (req, res) => {
  const { ano } = req.query;

  let query = `
    SELECT f.*, c.nome as colaborador_nome, c.cargo, c.setor
    FROM ferias f
    JOIN colaboradores c ON f.colaborador_id = c.id
  `;

  const params = [];

  if (ano) {
    query += ' WHERE f.ano_referencia = ?';
    params.push(ano);
  }

  query += ' ORDER BY f.data_inicio';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

// Obter férias por ID
exports.getById = (req, res) => {
  const { id } = req.params;

  db.get(
    `SELECT f.*, c.nome as colaborador_nome, c.cargo
     FROM ferias f
     JOIN colaboradores c ON f.colaborador_id = c.id
     WHERE f.id = ?`,
    [id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Férias não encontradas' });
      }
      res.json(row);
    }
  );
};

// Obter férias por colaborador
exports.getByColaborador = (req, res) => {
  const { colaborador_id } = req.params;

  db.all(
    `SELECT * FROM ferias
     WHERE colaborador_id = ?
     ORDER BY data_inicio DESC`,
    [colaborador_id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
};

// Criar novo período de férias
exports.create = (req, res) => {
  const {
    colaborador_id,
    data_inicio,
    data_fim,
    quantidade_dias,
    tipo_ferias,
    ano_referencia,
    status,
    observacoes,
    aprovado_por
  } = req.body;

  // Validar se colaborador existe
  db.get('SELECT * FROM colaboradores WHERE id = ? AND ativo = 1', [colaborador_id], (err, colab) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!colab) {
      return res.status(404).json({ error: 'Colaborador não encontrado' });
    }

    // Validar conflitos de datas
    db.get(
      `SELECT COUNT(*) as conflitos
       FROM ferias
       WHERE colaborador_id = ?
       AND ((data_inicio BETWEEN ? AND ?) OR (data_fim BETWEEN ? AND ?)
       OR (? BETWEEN data_inicio AND data_fim))`,
      [colaborador_id, data_inicio, data_fim, data_inicio, data_fim, data_inicio],
      (err2, result) => {
        if (err2) {
          return res.status(500).json({ error: err2.message });
        }

        if (result.conflitos > 0) {
          return res.status(400).json({ error: 'Já existem férias cadastradas neste período' });
        }

        // Inserir férias
        db.run(
          `INSERT INTO ferias
           (colaborador_id, data_inicio, data_fim, quantidade_dias, tipo_ferias, ano_referencia, status, observacoes, aprovado_por)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [colaborador_id, data_inicio, data_fim, quantidade_dias, tipo_ferias, ano_referencia, status || 'Planejada', observacoes, aprovado_por],
          function(err3) {
            if (err3) {
              return res.status(400).json({ error: err3.message });
            }
            res.status(201).json({
              id: this.lastID,
              message: 'Férias cadastradas com sucesso'
            });
          }
        );
      }
    );
  });
};

// Atualizar férias
exports.update = (req, res) => {
  const { id } = req.params;
  const {
    data_inicio,
    data_fim,
    quantidade_dias,
    tipo_ferias,
    ano_referencia,
    status,
    observacoes,
    aprovado_por
  } = req.body;

  db.run(
    `UPDATE ferias
     SET data_inicio = ?, data_fim = ?, quantidade_dias = ?, tipo_ferias = ?,
         ano_referencia = ?, status = ?, observacoes = ?, aprovado_por = ?
     WHERE id = ?`,
    [data_inicio, data_fim, quantidade_dias, tipo_ferias, ano_referencia, status, observacoes, aprovado_por, id],
    function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Férias não encontradas' });
      }
      res.json({ message: 'Férias atualizadas com sucesso' });
    }
  );
};

// Deletar férias
exports.delete = (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM ferias WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Férias não encontradas' });
    }
    res.json({ message: 'Férias removidas com sucesso' });
  });
};

// Aprovar férias
exports.aprovar = (req, res) => {
  const { id } = req.params;
  const { aprovado_por } = req.body;

  db.run(
    `UPDATE ferias SET status = 'Aprovada', aprovado_por = ? WHERE id = ?`,
    [aprovado_por, id],
    function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Férias não encontradas' });
      }
      res.json({ message: 'Férias aprovadas com sucesso' });
    }
  );
};

// Obter dias disponíveis por colaborador
exports.getDiasDisponiveis = (req, res) => {
  const { colaborador_id, ano } = req.params;

  db.get(
    'SELECT dias_ferias_ano, dias_extras FROM colaboradores WHERE id = ? AND ativo = 1',
    [colaborador_id],
    (err, colab) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!colab) {
        return res.status(404).json({ error: 'Colaborador não encontrado' });
      }

      db.get(
        `SELECT SUM(quantidade_dias) as dias_usados
         FROM ferias
         WHERE colaborador_id = ? AND ano_referencia = ?`,
        [colaborador_id, ano],
        (err2, result) => {
          if (err2) {
            return res.status(500).json({ error: err2.message });
          }

          const diasUsados = result.dias_usados || 0;
          const diasTotais = colab.dias_ferias_ano + colab.dias_extras;
          const diasDisponiveis = diasTotais - diasUsados;

          res.json({
            dias_totais: diasTotais,
            dias_ferias_ano: colab.dias_ferias_ano,
            dias_extras: colab.dias_extras,
            dias_usados: diasUsados,
            dias_disponiveis: diasDisponiveis
          });
        }
      );
    }
  );
};
