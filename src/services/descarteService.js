const DescarteModel = require('../models/descarteModel');
const CategoriaModel = require('../models/categoriaModel');
const crypto = require('crypto');

const DescarteService = {
  async criarRegistro({ id_usuario, id_ecoponto, id_categoria, peso_estimado_kg, observacao_usuario }) {
    // 1. Busca os fatores de cálculo da categoria escolhida
    const categoria = await CategoriaModel.buscarPorId(id_categoria);
    if (!categoria) {
      throw new Error('Categoria de material não encontrada.');
    }

    // 2. Calcula créditos verdes e CO2 evitado
    const creditos_gerados = Math.round(peso_estimado_kg * categoria.pontos_por_kg);
    const co2_evitado_kg = Number((peso_estimado_kg * categoria.fator_co2_por_kg).toFixed(2));

    // 3. Gera código único de validação (ex: ECO-A1B2C3)
    const codigo_validacao = `ECO-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    // 4. Salva no Supabase via Model
    return await DescarteModel.registrar({
      id_usuario,
      id_ecoponto,
      id_categoria,
      peso_estimado_kg,
      creditos_gerados,
      co2_evitado_kg,
      codigo_validacao,
      status: 'pendente',
      observacao_usuario
    });
  }
};

module.exports = DescarteService;