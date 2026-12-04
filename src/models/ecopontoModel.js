const supabase = require('../config/supabase');

const EcopontoModel = {
  async listarPorCidade(cidade = 'Valinhos') {
    const { data, error } = await supabase
      .from('ecoponto')
      .select(`
        *,
        ecoponto_categoria (
          observacao_especifica,
          categoria_material (id_categoria, nome, slug, pontos_por_kg)
        )
      `)
      .eq('cidade', cidade)
      .eq('status_validacao', 'aprovado');

    if (error) throw error;
    return data;
  },

  async buscarPorId(id_ecoponto) {
    const { data, error } = await supabase
      .from('ecoponto')
      .select(`
        *,
        ecoponto_categoria (
          observacao_especifica,
          categoria_material (*)
        )
      `)
      .eq('id_ecoponto', id_ecoponto)
      .single();

    if (error) throw error;
    return data;
  },

  async criar(dadosEcoponto) {
    const { data, error } = await supabase
      .from('ecoponto')
      .insert([dadosEcoponto])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

module.exports = EcopontoModel;