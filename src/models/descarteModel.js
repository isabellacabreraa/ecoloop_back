const supabase = require('../config/supabase');

const DescarteModel = {
  async registrar(dadosDescarte) {
    const { data, error } = await supabase
      .from('descartes_registrados')
      .insert([dadosDescarte])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async listarPorUsuario(id_usuario) {
    const { data, error } = await supabase
      .from('descartes_registrados')
      .select(`
        *,
        ecoponto (nome_fantasia, bairro),
        categoria_material (nome, slug)
      `)
      .eq('id_usuario', id_usuario)
      .order('data_registro', { ascending: false });

    if (error) throw error;
    return data;
  },

  async validarDescarte(id_descarte) {
    // Ao mudar para 'validado', a Trigger no Supabase soma os créditos e CO2 automaticamente no usuário
    const { data, error } = await supabase
      .from('descartes_registrados')
      .update({ status: 'validado' })
      .eq('id_descarte', id_descarte)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

module.exports = DescarteModel;