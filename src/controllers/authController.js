const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

async function registrar(req, res, next) {
  try {
    const { nome, email, senha, cpf_cnpj, tipo_perfil, cidade, uf } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, e-mail e senha são obrigatórios.' });
    }

    const perfilFinal = tipo_perfil === 'GESTOR' ? 'GESTOR' : 'CIDADAO';

    const existe = await pool.query('SELECT 1 FROM usuario WHERE email = $1', [email]);
    if (existe.rowCount > 0) {
      return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    const senha_hash = await bcrypt.hash(senha, 10);

    const { rows } = await pool.query(
      `INSERT INTO usuario (nome, email, senha_hash, cpf_cnpj, tipo_perfil, cidade, uf)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id_usuario, nome, email, tipo_perfil, cidade, uf, saldo_creditos_verdes`,
      [nome, email, senha_hash, cpf_cnpj || null, perfilFinal, cidade || null, uf || null]
    );

    res.status(201).json({ mensagem: 'Usuário cadastrado com sucesso!', usuario: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const { rows } = await pool.query('SELECT * FROM usuario WHERE email = $1', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const usuario = rows[0];
    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const token = jwt.sign(
      { id_usuario: usuario.id_usuario, tipo_perfil: usuario.tipo_perfil },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    delete usuario.senha_hash;
    res.json({ token, usuario });
  } catch (err) {
    next(err);
  }
}

async function obterMeuImpacto(req, res, next) {
  try {
    const id_usuario = req.usuario.id_usuario;

    const userRes = await pool.query(
      'SELECT id_usuario, nome, email, tipo_perfil, saldo_creditos_verdes, total_co2_evitado_kg FROM usuario WHERE id_usuario = $1',
      [id_usuario]
    );

    const statsRes = await pool.query(
      `SELECT 
         COUNT(*) FILTER (WHERE status = 'VALIDADO') AS total_descartes_validados,
         COUNT(*) FILTER (WHERE status = 'PENDENTE') AS total_descartes_pendentes,
         COALESCE(SUM(peso_estimado_kg) FILTER (WHERE status = 'VALIDADO'), 0) AS total_kg_reciclado
       FROM descartes_registrados
       WHERE id_usuario = $1`,
      [id_usuario]
    );

    res.json({
      ...userRes.rows[0],
      ...statsRes.rows[0],
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { registrar, login, obterMeuImpacto };