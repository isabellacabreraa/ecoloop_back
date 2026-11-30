const express = require('express');
const router = express.Router();

const { autenticarToken, autorizarPerfis } = require('../middlewares/authMiddleware');
const authController = require('../controllers/authController');
const ecopontoController = require('../controllers/ecopontoController');
const categoriaController = require('../controllers/categoriaController');
const descarteController = require('../controllers/descarteController');
const beneficioController = require('../controllers/beneficioController');

// Healthcheck
router.get('/health', (req, res) => res.json({ status: 'OK', projeto: 'Ecoloop API 2026' }));

// Autenticação e Impacto do Usuário
router.post('/auth/register', authController.registrar);
router.post('/auth/login', authController.login);
router.get('/usuarios/me/impacto', autenticarToken, authController.obterMeuImpacto);

// Ecopontos (CRUD completo + Aprovação)
router.get('/ecopontos', ecopontoController.listar);
router.get('/ecopontos/:id', ecopontoController.buscarPorId);
router.post('/ecopontos', autenticarToken, autorizarPerfis('GESTOR', 'ADMIN'), ecopontoController.criar);
router.put('/ecopontos/:id', autenticarToken, autorizarPerfis('GESTOR', 'ADMIN'), ecopontoController.atualizar);
router.patch('/ecopontos/:id/status', autenticarToken, autorizarPerfis('ADMIN'), ecopontoController.alterarStatus);
router.delete('/ecopontos/:id', autenticarToken, autorizarPerfis('ADMIN'), ecopontoController.remover);

// Categorias e Guia Prático de Descarte
router.get('/categorias', categoriaController.listarCategorias);
router.get('/guias', categoriaController.listarGuias);
router.post('/guias', autenticarToken, autorizarPerfis('ADMIN'), categoriaController.criarGuia);

// Registro e Validação de Descartes
router.post('/descartes', autenticarToken, descarteController.criar);
router.get('/descartes/meus', autenticarToken, descarteController.listarMeus);
router.get('/descartes/ecoponto/:id', autenticarToken, autorizarPerfis('GESTOR', 'ADMIN'), descarteController.listarPorEcoponto);
router.patch('/descartes/:id/validar', autenticarToken, autorizarPerfis('GESTOR', 'ADMIN'), descarteController.validar);

// Benefícios e Vouchers
router.get('/beneficios', beneficioController.listarBeneficios);
router.post('/beneficios/:id/resgatar', autenticarToken, beneficioController.resgatar);
router.get('/beneficios/meus-resgates', autenticarToken, beneficioController.listarMeusResgates);

module.exports = router;