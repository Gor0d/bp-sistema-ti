const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Rota pública - Login
router.post('/login', authController.login);

// Rotas protegidas - requerem autenticação
router.get('/me', authController.verificarToken, authController.getUsuarioAtual);

// Rotas admin - requerem permissão de admin
router.get('/usuarios',
  authController.verificarToken,
  authController.verificarPermissao(['admin']),
  authController.listarUsuarios
);

router.post('/usuarios',
  authController.verificarToken,
  authController.verificarPermissao(['admin']),
  authController.criarUsuario
);

router.put('/usuarios/:id',
  authController.verificarToken,
  authController.verificarPermissao(['admin']),
  authController.atualizarUsuario
);

router.get('/auditoria',
  authController.verificarToken,
  authController.verificarPermissao(['admin']),
  authController.getAuditoria
);

module.exports = router;
