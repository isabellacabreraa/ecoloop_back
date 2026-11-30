const pool = require('../config/db');
const crypto = require('crypto');

async function registrarDescarte({ id_usuario, id_ecoponto, id_categoria, peso_estimado_kg, observacao_usuario }) {
  if (!id_ecoponto || !id_categoria || !peso_estimado_kg || Number(peso_estimado_kg) <= 0) {
    const erro = new Error('Campos obrigatórios inválidos ou peso menor/igual a zero.');
    erro.statusCode = 400;
    throw erro;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const ecopontoRes = await client.query(
      'SELECT status_validacao FROM ecoponto WHERE id_ecoponto = $1',
      [id_ecoponto]
    );
    if (ecopontoRes.rowCount === 0) {
      const erro = new Error('Ecoponto não encontrado.');
      erro.statusCode = 404;
      throw erro;
    }
    if (ecopontoRes.rows[0].status_validacao !== 'APROVADO') {
      const erro = new Error('Este ecoponto não está ativo para recebimento de materiais.');
      erro.statusCode = 422;
      throw erro;
    }

    const aceitaRes = await client.query(
      'SELECT 1 FROM ecoponto_categoria WHERE id_ecoponto = $1 AND id_categoria = $2',
      [id_ecoponto, id_categoria]
    );
    if (aceitaRes.rowCount === 0) {
      const erro = new Error('Regra de Negócio: O ecoponto selecionado não aceita esta categoria de material.');
      erro.statusCode = 422;
      throw erro;
    }

    const catRes = await client.query(
      'SELECT pontos_por_kg, fator_co2_por_kg FROM categoria_material WHERE id_categoria = $1 AND ativo = TRUE',
      [id_categoria]
    );
    if (catRes.rowCount === 0) {
      const erro = new Error('Categoria de material inválida ou inativa.');
      erro.statusCode = 404;
      throw erro;
    }

    const { pontos_por_kg, fator_co2_por_kg } = catRes.rows[0];
    const creditos_gerados = Math.round(Number(peso_estimado_kg) * Number(pontos_por_kg));
    const co2_evitado_kg = Number((Number(peso_estimado_kg) * Number(fator_co2_por_kg)).toFixed(2));
    const codigo_validacao = `DESC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const insertRes = await client.query(
      `INSERT INTO descartes_registrados 
        (id_usuario, id_ecoponto, id_categoria, peso_estimado_kg, creditos_gerados, co2_evitado_kg, codigo_validacao, status, observacao_usuario)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDENTE', $8)
       RETURNING *`,
      [id_usuario, id_ecoponto, id_categoria, peso_estimado_kg, creditos_gerados, co2_evitado_kg, codigo_validacao, observacao_usuario || null]
    );

    await client.query('COMMIT');
    return insertRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function validarDescarte(id_descarte) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const descarteRes = await client.query(
      'SELECT * FROM descartes_registrados WHERE id_descarte = $1 FOR UPDATE',
      [id_descarte]
    );
    if (descarteRes.rowCount === 0) {
      const erro = new Error('Registro de descarte não encontrado.');
      erro.statusCode = 404;
      throw erro;
    }

    const descarte = descarteRes.rows[0];
    if (descarte.status === 'VALIDADO') {
      const erro = new Error('Este descarte já foi validado anteriormente.');
      erro.statusCode = 409;
      throw erro;
    }

    const atualizado = await client.query(
      `UPDATE descartes_registrados 
       SET status = 'VALIDADO', data_validacao = CURRENT_TIMESTAMP 
       WHERE id_descarte = $1 RETURNING *`,
      [id_descarte]
    );

    await client.query(
      `UPDATE usuario 
       SET saldo_creditos_verdes = saldo_creditos_verdes + $1,
           total_co2_evitado_kg = total_co2_evitado_kg + $2
       WHERE id_usuario = $3`,
      [descarte.creditos_gerados, descarte.co2_evitado_kg, descarte.id_usuario]
    );

    await client.query('COMMIT');
    return atualizado.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { registrarDescarte, validarDescarte };