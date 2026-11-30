const pool = require('../config/db');
const crypto = require('crypto');

async function listarBeneficios(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM parceiro_beneficio 
       WHERE ativo = TRUE AND estoque_disponivel > 0 AND (validade_ate IS NULL OR validade_ate >= CURRENT_DATE)
       ORDER BY custo_creditos ASC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function resgatar(req, res, next) {
  const client = await pool.connect();
  try {
    const id_usuario = req.usuario.id_usuario;
    const id_beneficio = req.params.id;

    await client.query('BEGIN');

    const userRes = await client.query(
      'SELECT saldo_creditos_verdes FROM usuario WHERE id_usuario = $1 FOR UPDATE',
      [id_usuario]
    );
    const benRes = await client.query(
      'SELECT * FROM parceiro_beneficio WHERE id_beneficio = $1 FOR UPDATE',
      [id_beneficio]
    );

    if (benRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ erro: 'Benefício não encontrado.' });
    }

    const beneficio = benRes.rows[0];
    const saldoAtual = userRes.rows[0].saldo_creditos_verdes;

    if (beneficio.estoque_disponivel <= 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ erro: 'Este benefício está esgotado.' });
    }

    if (saldoAtual < beneficio.custo_creditos) {
      await client.query('ROLLBACK');
      return res.status(400).json({ erro: 'Saldo de créditos verdes insuficiente.' });
    }

    const voucher = `ECO-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    await client.query(
      'UPDATE usuario SET saldo_creditos_verdes = saldo_creditos_verdes - $1 WHERE id_usuario = $2',
      [beneficio.custo_creditos, id_usuario]
    );
    await client.query(
      'UPDATE parceiro_beneficio SET estoque_disponivel = estoque_disponivel - 1 WHERE id_beneficio = $1',
      [id_beneficio]
    );

    const resgateRes = await client.query(
      `INSERT INTO resgate_beneficio (id_usuario, id_beneficio, creditos_debitados, voucher_codigo)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [id_usuario, id_beneficio, beneficio.custo_creditos, voucher]
    );

    await client.query('COMMIT');
    res.status(201).json({ mensagem: 'Benefício resgatado com sucesso!', resgate: resgateRes.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

async function listarMeusResgates(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT r.*, b.titulo, b.instituicao_parceira, b.descricao, b.validade_ate
       FROM resgate_beneficio r
       JOIN parceiro_beneficio b ON b.id_beneficio = r.id_beneficio
       WHERE r.id_usuario = $1
       ORDER BY r.data_resgate DESC`,
      [req.usuario.id_usuario]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { listarBeneficios, resgatar, listarMeusResgates };