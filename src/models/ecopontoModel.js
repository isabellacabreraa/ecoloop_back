const pool = require('../config/db');

async function listarEcopontos({ cidade, categoria, busca, agendamento }) {
  const valores = ['APROVADO'];
  const condicoes = ['e.status_validacao = $1'];

  if (cidade) {
    valores.push(`%${cidade}%`);
    condicoes.push(`e.cidade ILIKE $${valores.length}`);
  }

  if (agendamento === 'true') {
    condicoes.push(`e.aceita_agendamento = TRUE`);
  }

  if (busca) {
    valores.push(`%${busca}%`);
    condicoes.push(
      `(e.nome_fantasia ILIKE $${valores.length} OR e.logradouro ILIKE $${valores.length} OR e.bairro ILIKE $${valores.length})`
    );
  }

  if (categoria) {
    valores.push(categoria);
    condicoes.push(`EXISTS (
      SELECT 1 FROM ecoponto_categoria ec
      JOIN categoria_material cm ON cm.id_categoria = ec.id_categoria
      WHERE ec.id_ecoponto = e.id_ecoponto AND (cm.slug = $${valores.length} OR cm.nome ILIKE $${valores.length})
    )`);
  }

  const query = `
    SELECT 
      e.*,
      COALESCE(
        json_agg(
          json_build_object(
            'id_categoria', cm.id_categoria,
            'nome', cm.nome,
            'slug', cm.slug,
            'icone_url', cm.icone_url,
            'observacao', ec.observacao_especifica
          )
        ) FILTER (WHERE cm.id_categoria IS NOT NULL), '[]'
      ) AS materiais_aceitos
    FROM ecoponto e
    LEFT JOIN ecoponto_categoria ec ON ec.id_ecoponto = e.id_ecoponto
    LEFT JOIN categoria_material cm ON cm.id_categoria = ec.id_categoria
    WHERE ${condicoes.join(' AND ')}
    GROUP BY e.id_ecoponto
    ORDER BY e.nome_fantasia ASC;
  `;

  const { rows } = await pool.query(query, valores);
  return rows;
}

module.exports = { listarEcopontos };