const express = require('express');
const router = express.Router();
const colaboradoresController = require('../controllers/colaboradoresController');

router.get('/', colaboradoresController.getAll);
router.get('/stats', colaboradoresController.getStats);
router.get('/:id', colaboradoresController.getById);
router.post('/', colaboradoresController.create);
router.put('/:id', colaboradoresController.update);
router.delete('/:id', colaboradoresController.delete);
router.post('/:id/dias-extras', colaboradoresController.addDiasExtras);

module.exports = router;
