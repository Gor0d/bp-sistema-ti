const express = require('express');
const router = express.Router();
const feriasController = require('../controllers/feriasController');

router.get('/', feriasController.getAll);
router.get('/:id', feriasController.getById);
router.get('/colaborador/:colaborador_id', feriasController.getByColaborador);
router.get('/disponivel/:colaborador_id/:ano', feriasController.getDiasDisponiveis);
router.post('/', feriasController.create);
router.put('/:id', feriasController.update);
router.delete('/:id', feriasController.delete);
router.patch('/:id/aprovar', feriasController.aprovar);

module.exports = router;
