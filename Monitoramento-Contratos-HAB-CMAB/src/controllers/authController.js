const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, '../database/data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'contratos.db');
const JWT_SECRET = 'hospital-secret-key-2024'; // Em produção, usar variável de ambiente

const db = new sqlite3.Database(dbPath);

// Login
exports.login = (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ error: 'Email e senha são obrigatórios' });
  }

  db.get('SELECT * FROM usuarios WHERE email = ? AND ativo = 1', [email], (err, usuario) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!usuario) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verificar senha
    const senhaValida = bcrypt.compareSync(senha, usuario.senha);
    if (!senhaValida) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Gerar token JWT
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        nome: usuario.nome,
        permissao: usuario.permissao
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Remover senha do retorno
    delete usuario.senha;

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        permissao: usuario.permissao
      }
    });
  });
};

// Verificar token
exports.verificarToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
};

// Verificar permissão
exports.verificarPermissao = (permissoesPermitidas) => {
  return (req, res, next) => {
    if (!permissoesPermitidas.includes(req.usuario.permissao)) {
      return res.status(403).json({ error: 'Sem permissão para esta ação' });
    }
    next();
  };
};

// Registrar auditoria
exports.registrarAuditoria = (usuarioId, usuarioNome, acao, tabela, registroId, detalhes) => {
  db.run(
    `INSERT INTO auditoria (usuario_id, usuario_nome, acao, tabela, registro_id, detalhes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [usuarioId, usuarioNome, acao, tabela, registroId, detalhes]
  );
};

// Obter usuário atual
exports.getUsuarioAtual = (req, res) => {
  db.get('SELECT id, nome, email, permissao FROM usuarios WHERE id = ?',
    [req.usuario.id],
    (err, usuario) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(usuario);
    }
  );
};

// Listar todos os usuários (apenas admin)
exports.listarUsuarios = (req, res) => {
  db.all('SELECT id, nome, email, permissao, ativo, created_at FROM usuarios',
    [],
    (err, usuarios) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(usuarios);
    }
  );
};

// Criar novo usuário (apenas admin)
exports.criarUsuario = (req, res) => {
  const { nome, email, senha, permissao } = req.body;

  if (!nome || !email || !senha || !permissao) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  }

  const senhaHash = bcrypt.hashSync(senha, 10);

  db.run(
    `INSERT INTO usuarios (nome, email, senha, permissao) VALUES (?, ?, ?, ?)`,
    [nome, email, senhaHash, permissao],
    function(err) {
      if (err) {
        return res.status(400).json({ error: 'Email já cadastrado' });
      }

      exports.registrarAuditoria(
        req.usuario.id,
        req.usuario.nome,
        'CREATE',
        'usuarios',
        this.lastID,
        `Criou usuário: ${nome}`
      );

      res.status(201).json({
        id: this.lastID,
        nome,
        email,
        permissao
      });
    }
  );
};

// Atualizar usuário (apenas admin)
exports.atualizarUsuario = (req, res) => {
  const { id } = req.params;
  const { nome, email, permissao, ativo } = req.body;

  db.run(
    `UPDATE usuarios SET nome = ?, email = ?, permissao = ?, ativo = ? WHERE id = ?`,
    [nome, email, permissao, ativo, id],
    function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      exports.registrarAuditoria(
        req.usuario.id,
        req.usuario.nome,
        'UPDATE',
        'usuarios',
        id,
        `Atualizou usuário: ${nome}`
      );

      res.json({ message: 'Usuário atualizado' });
    }
  );
};

// Obter histórico de auditoria
exports.getAuditoria = (req, res) => {
  const { limite = 100 } = req.query;

  db.all(
    `SELECT * FROM auditoria ORDER BY created_at DESC LIMIT ?`,
    [parseInt(limite)],
    (err, registros) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(registros);
    }
  );
};
