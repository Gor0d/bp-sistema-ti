const express = require('express');
const router = express.Router();
const sistemasController = require('../controllers/sistemasController');

// Rotas
router.get('/', sistemasController.getAll);
router.get('/stats', sistemasController.getStats);
router.get('/:id', sistemasController.getById);
router.post('/', sistemasController.create);
router.put('/:id', sistemasController.update);
router.delete('/:id', sistemasController.delete);

module.exports = router;
