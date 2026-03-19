const express = require('express');
const router = express.Router();
const contratosController = require('../controllers/contratosController');

// Rotas
router.get('/', contratosController.getAll);
router.get('/stats', contratosController.getStats);
router.get('/:id', contratosController.getById);
router.post('/', contratosController.create);
router.put('/:id', contratosController.update);
router.delete('/:id', contratosController.delete);

module.exports = router;
