-- Senha de todos os usuários abaixo: 123456
INSERT INTO usuario (id_usuario, nome, email, senha_hash, cpf_cnpj, tipo_perfil, cidade, uf, saldo_creditos_verdes, total_co2_evitado_kg) VALUES
('11111111-1111-1111-1111-111111111111', 'Admin Ecoloop', 'admin@ecoloop.com.br', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '00.000.000/0001-00', 'ADMIN', 'Valinhos', 'SP', 0, 0),
('22222222-2222-2222-2222-222222222222', 'Cooperativa Recicla Valinhos', 'gestor@reciclavalinhos.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '12.345.678/0001-99', 'GESTOR', 'Valinhos', 'SP', 0, 0),
('33333333-3333-3333-3333-333333333333', 'João Silva', 'joao@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '111.222.333-44', 'CIDADAO', 'Valinhos', 'SP', 250, 34.50);

-- 6 Categorias de Materiais
INSERT INTO categoria_material (nome, slug, descricao_curta, pontos_por_kg, fator_co2_por_kg) VALUES
('Plástico', 'plastico', 'Garrafas PET, embalagens de limpeza, potes e sacolas limpas.', 15, 1.80),
('Papel e Papelão', 'papel', 'Jornais, revistas, caixas de papelão desmontadas e folhas.', 10, 1.20),
('Vidro', 'vidro', 'Potes de conserva, garrafas e frascos inteiros ou bem embalados.', 12, 0.90),
('Metal e Alumínio', 'metal', 'Latas de bebidas, enlatados limpos, tampas e sucatas leves.', 25, 4.50),
('Eletrônicos (E-lixo)', 'eletronicos', 'Celulares, cabos, carregadores, pilhas, baterias e placas.', 50, 8.00),
('Óleo de Cozinha', 'oleo', 'Óleo vegetal usado armazenado em garrafa PET fechada.', 30, 3.20);

-- Guia Prático de Descarte
INSERT INTO guia_descarte (id_categoria, titulo_item, como_preparar, o_que_nao_fazer, nivel_cuidado) VALUES
(1, 'Garrafas PET e Embalagens', 'Esvazie completamente, passe água rápida para tirar resíduos e amasse.', 'Não misturar embalagens com restos de comida ou gordura.', 'BAIXO'),
(2, 'Caixas de Papelão', 'Desmonte as caixas para economizar espaço e mantenha em local seco.', 'Não molhar nem enviar caixas de pizza engorduradas.', 'BAIXO'),
(3, 'Vidros Quebrados', 'Embrulhe os cacos em jornal grosso ou garrafa PET cortada e identificada.', 'Nunca jogue vidro solto em sacolas plásticas comuns.', 'ALTO'),
(4, 'Latas de Alumínio e Aço', 'Retire restos de líquidos e amasse se possível.', 'Não deixe restos orgânicos dentro de latas de conserva.', 'MEDIO'),
(5, 'Pilhas, Baterias e Celulares', 'Isole os polos com fita adesiva e leve a um ponto de coleta específico.', 'Jamais descarte no lixo comum ou perfure baterias.', 'PERIGOSO'),
(6, 'Óleo de Fritura Usado', 'Espere esfriar, coe e armazene em garrafa PET transparente bem fechada.', 'Nunca despeje óleo na pia ou no ralo.', 'MEDIO');

-- 10 Ecopontos (KPI01 = 10 pontos cadastrados)
INSERT INTO ecoponto (id_ecoponto, id_gestor, nome_fantasia, tipo_entidade, telefone, cep, logradouro, numero, bairro, cidade, uf, latitude, longitude, horario_funcionamento, aceita_agendamento, status_validacao) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '22222222-2222-2222-2222-222222222222', 'Ecoponto Central Valinhos', 'ECOPONTO_MUNICIPAL', '(19) 3871-1001', '13270-000', 'Av. dos Esportes', '500', 'Centro', 'Valinhos', 'SP', -22.97080000, -46.99610000, 'Seg a Sáb das 08h às 17h', TRUE, 'APROVADO'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '22222222-2222-2222-2222-222222222222', 'Cooperativa Recicla Valinhos', 'COOPERATIVA', '(19) 3871-1002', '13272-100', 'Rua das Indústrias', '120', 'Jardim Pinheiros', 'Valinhos', 'SP', -22.96500000, -47.00200000, 'Seg a Sex das 07h30 às 17h', TRUE, 'APROVADO'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '22222222-2222-2222-2222-222222222222', 'PEV Parque CLT', 'PEV', '(19) 3871-1003', '13270-450', 'Av. Dr. Altino Gouveia', '800', 'Jardim Pinheiros', 'Valinhos', 'SP', -22.96850000, -47.00550000, 'Todos os dias das 06h às 20h', FALSE, 'APROVADO'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', '22222222-2222-2222-2222-222222222222', 'Ecoponto Vila Santana', 'ECOPONTO_MUNICIPAL', '(19) 3871-1004', '13274-010', 'Rua Clark', '340', 'Vila Santana', 'Valinhos', 'SP', -22.97800000, -46.99100000, 'Seg a Sáb das 08h às 17h', FALSE, 'APROVADO'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', '22222222-2222-2222-2222-222222222222', 'Ponto Verde Paiquerê', 'PONTO_PRIVADO', '(19) 3871-1005', '13271-200', 'Estrada do Jequitibá', '1500', 'Paiquerê', 'Valinhos', 'SP', -22.95500000, -46.98200000, 'Ter a Dom das 09h às 18h', TRUE, 'APROVADO'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', '22222222-2222-2222-2222-222222222222', 'PEV Eletrônicos Shopping Valinhos', 'PEV', '(19) 3871-1006', '13276-000', 'Rua Paiquerê', '200', 'Jardim Paiquerê', 'Valinhos', 'SP', -22.96120000, -46.98900000, 'Seg a Dom das 10h às 22h', FALSE, 'APROVADO'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', '22222222-2222-2222-2222-222222222222', 'Ecoponto Jardim São Marcos', 'ECOPONTO_MUNICIPAL', '(19) 3871-1007', '13275-300', 'Av. Gessy Lever', '910', 'Jardim São Marcos', 'Valinhos', 'SP', -22.98400000, -47.01200000, 'Seg a Sáb das 08h às 17h', FALSE, 'APROVADO'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8', '22222222-2222-2222-2222-222222222222', 'EcoÓleo Cooperativa Sul', 'COOPERATIVA', '(19) 3871-1008', '13273-120', 'Rua Itália', '450', 'Jardim Ribeiro', 'Valinhos', 'SP', -22.97400000, -47.00100000, 'Seg a Sex das 08h às 16h', TRUE, 'APROVADO'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', '22222222-2222-2222-2222-222222222222', 'PEV Terminal Rodoviário', 'PEV', '(19) 3871-1009', '13270-050', 'Av. dos Imigrantes', '100', 'Centro', 'Valinhos', 'SP', -22.97220000, -46.99850000, '24 horas', FALSE, 'APROVADO'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa10', '22222222-2222-2222-2222-222222222222', 'Ecoponto Macuco', 'ECOPONTO_MUNICIPAL', '(19) 3871-1010', '13279-000', 'Estrada Municipal do Macuco', '2100', 'Macuco', 'Valinhos', 'SP', -23.01500000, -46.96500000, 'Seg a Sáb das 08h às 16h', FALSE, 'APROVADO');

-- Vínculo Ecoponto x Categorias Aceitas
INSERT INTO ecoponto_categoria (id_ecoponto, id_categoria) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 1), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 2), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 3), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 4),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 1), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 2), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 3), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 4), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 6),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 1), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 2), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 4),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 1), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 2), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 3),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 1), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 2), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 6),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', 5),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', 1), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', 2), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', 3), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', 4),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8', 6),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', 1), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', 4), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', 5),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa10', 1), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa10', 2), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa10', 3), ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa10', 4);

-- Benefícios Parceiros
INSERT INTO parceiro_beneficio (titulo, instituicao_parceira, descricao, custo_creditos, estoque_disponivel, validade_ate) VALUES
('Cupom 15% Orgânicos', 'Feira Verde Valinhos', 'Desconto de 15% na compra de frutas e verduras orgânicas.', 100, 50, '2026-12-31'),
('Muda de Árvore Nativa', 'Viveiro Municipal', 'Retire uma muda nativa de Ipê ou Pitangueira.', 80, 100, '2026-12-31'),
('Vale Café Sustentável', 'Cafeteria Grão Vivo', '1 café coado orgânico grátis levando seu copo reutilizável.', 60, 40, '2026-12-31');