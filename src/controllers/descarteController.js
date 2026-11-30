const pool = require('../config/db');
const descarteService = require('../services/descarteService');

async function criar(req, res, next) {
  try {
    const novo = await descarteService.registrarDescarte({
      id_usuario: req.usuario.id_usuario,
      ...req.body,
    });
    res.status(201).json({
      mensagem: 'Ação de reciclagem registrada! Apresente o código no ecoponto para validar seus pontos.',
      descarte: novo,
    });
  } catch (err) {
    next(err);
  }
}

async function listarMeus(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT d.*, e.nome_fantasia AS ecoponto_nome, c.nome AS categoria_nome
       FROM descartes_registrados d
       JOIN ecoponto e ON e.id_ecoponto = d.id_ecoponto
       JOIN categoria_material c ON c.id_categoria = d.id_categoria
       WHERE d.id_usuario = $1
       ORDER BY d.data_registro DESC`,
      [req.usuario.id_usuario]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function listarPorEcoponto(req, res, next) {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT d.*, u.nome AS cidadao_nome, c.nome AS categoria_nome
       FROM descartes_registrados d
       JOIN usuario u ON u.id_usuario = d.id_usuario
       JOIN categoria_material c ON c.id_categoria = d.id_categoria
       WHERE d.id_ecoponto = $1
       ORDER BY d.data_registro DESC`,
      [id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function validar(req, res, next) {
  try {
    const atualizado = await descarteService.validarDescarte(req.params.id);
    res.json({ mensagem: 'Descarte validado e créditos verdes transferidos!', descarte: atualizado });
  } catch (err) {
    next(err);
  }
}

module.exports = { criar, listarMeus, listarPorEcoponto, validar };