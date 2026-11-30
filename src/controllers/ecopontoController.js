const pool = require('../config/db');
const ecopontoModel = require('../models/ecopontoModel');

async function listar(req, res, next) {
  try {
    const ecopontos = await ecopontoModel.listarEcopontos(req.query);
    res.json(ecopontos);
  } catch (err) {
    next(err);
  }
}

async function buscarPorId(req, res, next) {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT e.*,
        COALESCE(json_agg(json_build_object(
          'id_categoria', cm.id_categoria, 'nome', cm.nome, 'slug', cm.slug, 'observacao', ec.observacao_especifica
        )) FILTER (WHERE cm.id_categoria IS NOT NULL), '[]') AS materiais_aceitos
       FROM ecoponto e
       LEFT JOIN ecoponto_categoria ec ON ec.id_ecoponto = e.id_ecoponto
       LEFT JOIN categoria_material cm ON cm.id_categoria = ec.id_categoria
       WHERE e.id_ecoponto = $1
       GROUP BY e.id_ecoponto`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ erro: 'Ecoponto não encontrado.' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function criar(req, res, next) {
  const client = await pool.connect();
  try {
    const {
      nome_fantasia, razao_social, cnpj, tipo_entidade, telefone, email_contato,
      cep, logradouro, numero, bairro, cidade, uf, latitude, longitude,
      horario_funcionamento, regras_acesso, aceita_agendamento, categorias_ids
    } = req.body;

    if (!nome_fantasia || !cep || !logradouro || !cidade || !uf || !latitude || !longitude || !Array.isArray(categorias_ids) || categorias_ids.length === 0) {
      return res.status(400).json({
        erro: 'Preencha todos os campos obrigatórios de endereço, coordenadas e selecione ao menos uma categoria de material.'
      });
    }

    await client.query('BEGIN');

    const statusInicial = req.usuario.tipo_perfil === 'ADMIN' ? 'APROVADO' : 'PENDENTE';

    const insertPonto = await client.query(
      `INSERT INTO ecoponto (
        id_gestor, nome_fantasia, razao_social, cnpj, tipo_entidade, telefone, email_contato,
        cep, logradouro, numero, bairro, cidade, uf, latitude, longitude,
        horario_funcionamento, regras_acesso, aceita_agendamento, status_validacao
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
      RETURNING *`,
      [
        req.usuario.id_usuario, nome_fantasia, razao_social || null, cnpj || null,
        tipo_entidade || 'COOPERATIVA', telefone || null, email_contato || null,
        cep, logradouro, numero || null, bairro || null, cidade, uf, latitude, longitude,
        horario_funcionamento || null, regras_acesso || null, Boolean(aceita_agendamento), statusInicial
      ]
    );

    const novoEcoponto = insertPonto.rows[0];

    for (const id_cat of categorias_ids) {
      await client.query(
        'INSERT INTO ecoponto_categoria (id_ecoponto, id_categoria) VALUES ($1, $2)',
        [novoEcoponto.id_ecoponto, id_cat]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ mensagem: 'Ecoponto cadastrado com sucesso!', ecoponto: novoEcoponto });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

async function atualizar(req, res, next) {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const {
      nome_fantasia, telefone, email_contato, cep, logradouro, numero,
      bairro, cidade, uf, latitude, longitude, horario_funcionamento,
      regras_acesso, aceita_agendamento, categorias_ids
    } = req.body;

    const pontoRes = await client.query('SELECT id_gestor FROM ecoponto WHERE id_ecoponto = $1', [id]);
    if (pontoRes.rowCount === 0) {
      return res.status(404).json({ erro: 'Ecoponto não encontrado.' });
    }

    // Garante que apenas o gestor dono do ponto ou um ADMIN possa editar (RE01)
    if (req.usuario.tipo_perfil !== 'ADMIN' && pontoRes.rows[0].id_gestor !== req.usuario.id_usuario) {
      return res.status(403).json({ erro: 'Você só pode editar ecopontos sob sua gestão.' });
    }

    await client.query('BEGIN');

    const updateRes = await client.query(
      `UPDATE ecoponto SET
        nome_fantasia = COALESCE($1, nome_fantasia),
        telefone = COALESCE($2, telefone),
        email_contato = COALESCE($3, email_contato),
        cep = COALESCE($4, cep),
        logradouro = COALESCE($5, logradouro),
        numero = COALESCE($6, numero),
        bairro = COALESCE($7, bairro),
        cidade = COALESCE($8, cidade),
        uf = COALESCE($9, uf),
        latitude = COALESCE($10, latitude),
        longitude = COALESCE($11, longitude),
        horario_funcionamento = COALESCE($12, horario_funcionamento),
        regras_acesso = COALESCE($13, regras_acesso),
        aceita_agendamento = COALESCE($14, aceita_agendamento)
       WHERE id_ecoponto = $15
       RETURNING *`,
      [
        nome_fantasia, telefone, email_contato, cep, logradouro, numero,
        bairro, cidade, uf, latitude, longitude, horario_funcionamento,
        regras_acesso, aceita_agendamento, id
      ]
    );

    if (Array.isArray(categorias_ids) && categorias_ids.length > 0) {
      await client.query('DELETE FROM ecoponto_categoria WHERE id_ecoponto = $1', [id]);
      for (const id_cat of categorias_ids) {
        await client.query(
          'INSERT INTO ecoponto_categoria (id_ecoponto, id_categoria) VALUES ($1, $2)',
          [id, id_cat]
        );
      }
    }

    await client.query('COMMIT');
    res.json({ mensagem: 'Ecoponto atualizado com sucesso!', ecoponto: updateRes.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

async function alterarStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status_validacao } = req.body;
    const permitidos = ['APROVADO', 'REJEITADO', 'INATIVO'];

    if (!permitidos.includes(status_validacao)) {
      return res.status(400).json({ erro: 'Status inválido.' });
    }

    const { rows } = await pool.query(
      'UPDATE ecoponto SET status_validacao = $1 WHERE id_ecoponto = $2 RETURNING *',
      [status_validacao, id]
    );

    if (rows.length === 0) return res.status(404).json({ erro: 'Ecoponto não encontrado.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function remover(req, res, next) {
  try {
    const { id } = req.params;
    const { rowCount } = await pool.query(
      "UPDATE ecoponto SET status_validacao = 'INATIVO' WHERE id_ecoponto = $1",
      [id]
    );
    if (rowCount === 0) return res.status(404).json({ erro: 'Ecoponto não encontrado.' });
    res.json({ mensagem: 'Ecoponto inativado/removido das buscas com sucesso.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, alterarStatus, remover };