const supabase = require('../config/supabase');

const CategoriaModel = {
  async listarTodasComGuia() {
    const { data, error } = await supabase
      .from('categoria_material')
      .select(`
        *,
        guia_descarte (*)
      `)
      .eq('ativo', true)
      .order('id_categoria', { ascending: true });

    if (error) throw error;
    return data;
  },

  async buscarPorId(id_categoria) {
    const { data, error } = await supabase
      .from('categoria_material')
      .select('*')
      .eq('id_categoria', id_categoria)
      .single();

    if (error) throw error;
    return data;
  }
};

module.exports = CategoriaModel;