const pool = require('../config/db');

async function listarCategorias(req, res, next) {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM categoria_material WHERE ativo = TRUE ORDER BY id_categoria ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function listarGuias(req, res, next) {
  try {
    const { categoria_id, busca, nivel_cuidado } = req.query;
    const valores = [];
    const filtros = [];

    if (categoria_id) {
      valores.push(categoria_id);
      filtros.push(`g.id_categoria = $${valores.length}`);
    }
    if (nivel_cuidado) {
      valores.push(nivel_cuidado.toUpperCase());
      filtros.push(`g.nivel_cuidado = $${valores.length}`);
    }
    if (busca) {
      valores.push(`%${busca}%`);
      filtros.push(`(g.titulo_item ILIKE $${valores.length} OR g.como_preparar ILIKE $${valores.length})`);
    }

    const where = filtros.length > 0 ? `WHERE ${filtros.join(' AND ')}` : '';
    const query = `
      SELECT g.*, c.nome AS categoria_nome, c.slug AS categoria_slug
      FROM guia_descarte g
      JOIN categoria_material c ON c.id_categoria = g.id_categoria
      ${where}
      ORDER BY g.titulo_item ASC
    `;

    const { rows } = await pool.query(query, valores);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function criarGuia(req, res, next) {
  try {
    const { id_categoria, titulo_item, como_preparar, o_que_nao_fazer, nivel_cuidado, imagem_url } = req.body;

    if (!id_categoria || !titulo_item || !como_preparar || !nivel_cuidado) {
      return res.status(400).json({ erro: 'Preencha categoria, título, como preparar e nível de cuidado.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO guia_descarte (id_categoria, titulo_item, como_preparar, o_que_nao_fazer, nivel_cuidado, imagem_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [id_categoria, titulo_item, como_preparar, o_que_nao_fazer || null, nivel_cuidado.toUpperCase(), imagem_url || null]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

module.exports = { listarCategorias, listarGuias, criarGuia };