const supabase = require('../config/supabase');

const BeneficioModel = {
  async listarDisponiveis() {
    const { data, error } = await supabase
      .from('parceiro_beneficio')
      .select('*')
      .eq('ativo', true)
      .gt('estoque_disponivel', 0);

    if (error) throw error;
    return data;
  },

  async registrarResgate(dadosResgate) {
    const { data, error } = await supabase
      .from('resgate_beneficio')
      .insert([dadosResgate])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

module.exports = BeneficioModel;