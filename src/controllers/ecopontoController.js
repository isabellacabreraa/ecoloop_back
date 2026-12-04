const EcopontoModel = require('../models/ecopontoModel');
const CategoriaModel = require('../models/categoriaModel');

const EcopontoController = {
  async listar(req, res, next) {
    try {
      const cidade = req.query.cidade || 'Valinhos';
      const ecopontos = await EcopontoModel.listarPorCidade(cidade);
      return res.json(ecopontos);
    } catch (err) {
      next(err);
    }
  },

  async detalhar(req, res, next) {
    try {
      const { id } = req.params;
      const ecoponto = await EcopontoModel.buscarPorId(id);
      return res.json(ecoponto);
    } catch (err) {
      next(err);
    }
  },

  async cadastrar(req, res, next) {
    try {
      const dados = {
        ...req.body,
        id_gestor: req.usuario.id_usuario,
        cidade: req.body.cidade || 'Valinhos',
        uf: req.body.uf || 'SP',
        status_validacao: req.usuario.tipo_perfil === 'admin' ? 'aprovado' : 'pendente'
      };

      const novo = await EcopontoModel.criar(dados);
      return res.status(201).json(novo);
    } catch (err) {
      next(err);
    }
  },

  async listarCategorias(req, res, next) {
    try {
      const categorias = await CategoriaModel.listarTodasComGuia();
      return res.json(categorias);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = EcopontoController;