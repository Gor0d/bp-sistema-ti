const express = require('express');
const router = express.Router();
const projetosController = require('../controllers/projetosController');

router.get('/', projetosController.getAll);
router.get('/stats', projetosController.getStats);
router.get('/atualizacoes', projetosController.getAllAtualizacoes);
router.get('/:id', projetosController.getById);
router.post('/', projetosController.create);
router.put('/:id', projetosController.update);
router.delete('/:id', projetosController.delete);
router.post('/:id/atualizacoes', projetosController.addAtualizacao);
router.get('/:id/atualizacoes', projetosController.getAtualizacoes);

module.exports = router;
