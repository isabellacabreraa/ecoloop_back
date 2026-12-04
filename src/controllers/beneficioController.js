const BeneficioModel = require('../models/beneficioModel');
const crypto = require('crypto');

const BeneficioController = {
  async listar(req, res, next) {
    try {
      const beneficios = await BeneficioModel.listarDisponiveis();
      return res.json(beneficios);
    } catch (err) {
      next(err);
    }
  },

  async resgatar(req, res, next) {
    try {
      const { id_beneficio, creditos_debitados } = req.body;
      const voucher_codigo = `VOUCH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const resgate = await BeneficioModel.registrarResgate({
        id_usuario: req.usuario.id_usuario,
        id_beneficio,
        creditos_debitados,
        voucher_codigo
      });

      return res.status(201).json(resgate);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = BeneficioController;