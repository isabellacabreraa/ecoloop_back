const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/authMiddleware');
const UsuarioController = require('../controllers/usuarioController');
const EcopontoController = require('../controllers/ecopontoController');
const DescarteController = require('../controllers/descarteController');
const BeneficioController = require('../controllers/beneficioController');

// Rotas Públicas
router.post('/auth/cadastrar', UsuarioController.cadastrar);
router.post('/auth/login', UsuarioController.login);

router.get('/ecopontos', EcopontoController.listar);
router.get('/ecopontos/:id', EcopontoController.detalhar);
router.get('/categorias', EcopontoController.listarCategorias);
router.get('/beneficios', BeneficioController.listar);

// Rotas Protegidas (Exigem Token Bearer)
router.get('/usuarios/perfil', authMiddleware, UsuarioController.meuPerfil);
router.post('/ecopontos', authMiddleware, EcopontoController.cadastrar);

router.post('/descartes', authMiddleware, DescarteController.registrar);
router.get('/descartes/historico', authMiddleware, DescarteController.meuHistorico);
router.patch('/descartes/:id/validar', authMiddleware, DescarteController.validar);

router.post('/beneficios/resgatar', authMiddleware, BeneficioController.resgatar);

module.exports = router;