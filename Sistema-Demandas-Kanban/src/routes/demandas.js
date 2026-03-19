const express = require('express');
const router = express.Router();
const demandasController = require('../controllers/demandasController');

router.get('/', demandasController.getAll);
router.get('/stats', demandasController.getStats);
router.get('/relatorio/pdf', demandasController.downloadRelatorioPdf);
router.get('/relatorio/excel', demandasController.downloadRelatorioExcel);
router.get('/:id', demandasController.getById);
router.post('/', demandasController.create);
router.put('/:id', demandasController.update);
router.patch('/:id/status', demandasController.updateStatus);
router.delete('/:id', demandasController.delete);

router.post('/comentarios', demandasController.addComentario);
router.get('/:demanda_id/comentarios', demandasController.getComentarios);

module.exports = router;
