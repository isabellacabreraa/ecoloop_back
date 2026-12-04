const DescarteService = require('../services/descarteService');
const DescarteModel = require('../models/descarteModel');

const DescarteController = {
  async registrar(req, res, next) {
    try {
      const { id_ecoponto, id_categoria, peso_estimado_kg, observacao_usuario } = req.body;

      if (!id_ecoponto || !id_categoria || !peso_estimado_kg) {
        return res.status(400).json({ erro: 'Ecoponto, categoria e peso estimado são obrigatórios.' });
      }

      const descarte = await DescarteService.criarRegistro({
        id_usuario: req.usuario.id_usuario,
        id_ecoponto,
        id_categoria,
        peso_estimado_kg,
        observacao_usuario
      });

      return res.status(201).json(descarte);
    } catch (err) {
      next(err);
    }
  },

  async meuHistorico(req, res, next) {
    try {
      const historico = await DescarteModel.listarPorUsuario(req.usuario.id_usuario);
      return res.json(historico);
    } catch (err) {
      next(err);
    }
  },

  async validar(req, res, next) {
    try {
      if (!['gestor', 'admin'].includes(req.usuario.tipo_perfil)) {
        return res.status(403).json({ erro: 'Apenas gestores ou administradores podem validar descartes.' });
      }

      const { id } = req.params;
      const validado = await DescarteModel.validarDescarte(id);
      return res.json(validado);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = DescarteController;