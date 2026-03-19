const db = require('../database/database');

const projetosController = {
  getAll: (req, res) => {
    const sql = 'SELECT * FROM projetos ORDER BY prioridade DESC, data_prevista ASC';
    db.all(sql, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ projetos: rows });
    });
  },

  getById: (req, res) => {
    const sql = 'SELECT * FROM projetos WHERE id = ?';
    db.get(sql, [req.params.id], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(404).json({ error: 'Projeto não encontrado' });
      res.json({ projeto: row });
    });
  },

  create: (req, res) => {
    const { nome_projeto, descricao, responsavel, status, prioridade, data_inicio, data_prevista, progresso, categoria, equipe, orcamento } = req.body;
    const sql = `INSERT INTO projetos (nome_projeto, descricao, responsavel, status, prioridade, data_inicio, data_prevista, progresso, categoria, equipe, orcamento)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(sql, [nome_projeto, descricao, responsavel, status, prioridade, data_inicio, data_prevista, progresso || 0, categoria, equipe, orcamento], function (err) {
      if (err) return res.status(500).json({ error: err.message });

      // Adicionar atualização na timeline
      const sqlAtualizacao = 'INSERT INTO atualizacoes (projeto_id, tipo, descricao, autor) VALUES (?, ?, ?, ?)';
      db.run(sqlAtualizacao, [this.lastID, 'criacao', `Projeto "${nome_projeto}" foi criado`, responsavel]);

      res.status(201).json({ message: 'Projeto criado com sucesso', id: this.lastID });
    });
  },

  update: (req, res) => {
    const { nome_projeto, descricao, responsavel, status, prioridade, data_inicio, data_prevista, data_conclusao, progresso, categoria, equipe, orcamento } = req.body;
    const sql = `UPDATE projetos SET nome_projeto = ?, descricao = ?, responsavel = ?, status = ?, prioridade = ?,
                 data_inicio = ?, data_prevista = ?, data_conclusao = ?, progresso = ?, categoria = ?, equipe = ?, orcamento = ?, updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?`;

    db.run(sql, [nome_projeto, descricao, responsavel, status, prioridade, data_inicio, data_prevista, data_conclusao, progresso, categoria, equipe, orcamento, req.params.id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Projeto não encontrado' });
      res.json({ message: 'Projeto atualizado com sucesso' });
    });
  },

  delete: (req, res) => {
    const sql = 'DELETE FROM projetos WHERE id = ?';
    db.run(sql, [req.params.id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Projeto não encontrado' });
      res.json({ message: 'Projeto deletado com sucesso' });
    });
  },

  getStats: (req, res) => {
    const sqlTotal = 'SELECT COUNT(*) as total FROM projetos';
    const sqlPorStatus = 'SELECT status, COUNT(*) as quantidade FROM projetos GROUP BY status';
    const sqlAtrasados = 'SELECT COUNT(*) as total FROM projetos WHERE date(data_prevista) < date("now") AND status != "Concluído"';
    const sqlProgressoMedio = 'SELECT AVG(progresso) as media FROM projetos WHERE status != "Concluído"';

    db.get(sqlTotal, [], (err, total) => {
      if (err) return res.status(500).json({ error: err.message });
      db.all(sqlPorStatus, [], (err, porStatus) => {
        if (err) return res.status(500).json({ error: err.message });
        db.get(sqlAtrasados, [], (err, atrasados) => {
          if (err) return res.status(500).json({ error: err.message });
          db.get(sqlProgressoMedio, [], (err, progresso) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ total_projetos: total.total, por_status: porStatus, projetos_atrasados: atrasados.total, progresso_medio: Math.round(progresso.media || 0) });
          });
        });
      });
    });
  },

  // Atualizações (Timeline)
  addAtualizacao: (req, res) => {
    const { tipo, descricao, autor } = req.body;
    const sql = 'INSERT INTO atualizacoes (projeto_id, tipo, descricao, autor) VALUES (?, ?, ?, ?)';
    db.run(sql, [req.params.id, tipo, descricao, autor], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ message: 'Atualização adicionada', id: this.lastID });
    });
  },

  getAtualizacoes: (req, res) => {
    const sql = 'SELECT * FROM atualizacoes WHERE projeto_id = ? ORDER BY created_at DESC';
    db.all(sql, [req.params.id], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ atualizacoes: rows });
    });
  },

  getAllAtualizacoes: (req, res) => {
    const sql = `SELECT a.*, p.nome_projeto FROM atualizacoes a
                 JOIN projetos p ON a.projeto_id = p.id
                 ORDER BY a.created_at DESC LIMIT 50`;
    db.all(sql, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ atualizacoes: rows });
    });
  }
};

module.exports = projetosController;
