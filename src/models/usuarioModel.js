const supabase = require('../config/supabase');

const UsuarioModel = {
  async criar(dadosUsuario) {
    const { data, error } = await supabase
      .from('usuario')
      .insert([dadosUsuario])
      .select('id_usuario, nome, email, tipo_perfil, cidade, uf, saldo_creditos_verdes, total_co2_evitado_kg')
      .single();

    if (error) throw error;
    return data;
  },

  async buscarPorEmail(email) {
    const { data, error } = await supabase
      .from('usuario')
      .select('*')
      .eq('email', email)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = nenhum registro encontrado
    return data;
  },

  async buscarPerfil(id_usuario) {
    const { data, error } = await supabase
      .from('usuario')
      .select('id_usuario, nome, email, tipo_perfil, cidade, uf, saldo_creditos_verdes, total_co2_evitado_kg, criado_em')
      .eq('id_usuario', id_usuario)
      .single();

    if (error) throw error;
    return data;
  }
};

module.exports = UsuarioModel;