const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UsuarioModel = require('../models/usuarioModel');

const JWT_SECRET = process.env.JWT_SECRET || 'ecoloop_valinhos_secret_2026';

const UsuarioController = {
  async cadastrar(req, res, next) {
    try {
      const { nome, email, senha, cpf_cnpj, tipo_perfil, cidade, uf } = req.body;

      if (!nome || !email || !senha) {
        return res.status(400).json({ erro: 'Nome, e-mail e senha são obrigatórios.' });
      }

      const existente = await UsuarioModel.buscarPorEmail(email);
      if (existente) {
        return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
      }

      const senha_hash = await bcrypt.hash(senha, 10);

      const novoUsuario = await UsuarioModel.criar({
        nome,
        email,
        senha_hash,
        cpf_cnpj: cpf_cnpj || null,
        tipo_perfil: tipo_perfil || 'cidadao',
        cidade: cidade || 'Valinhos',
        uf: uf || 'SP'
      });

      return res.status(201).json(novoUsuario);
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const { email, senha } = req.body;

      const usuario = await UsuarioModel.buscarPorEmail(email);
      if (!usuario) {
        return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
      }

      const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
      if (!senhaValida) {
        return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
      }

      const token = jwt.sign(
        { id_usuario: usuario.id_usuario, tipo_perfil: usuario.tipo_perfil },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const { senha_hash, ...dadosSeguros } = usuario;
      return res.json({ usuario: dadosSeguros, token });
    } catch (err) {
      next(err);
    }
  },

  async meuPerfil(req, res, next) {
    try {
      const perfil = await UsuarioModel.buscarPerfil(req.usuario.id_usuario);
      return res.json(perfil);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = UsuarioController;