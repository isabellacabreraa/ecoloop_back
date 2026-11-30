CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE usuario (
    id_usuario UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    cpf_cnpj VARCHAR(18) UNIQUE,
    tipo_perfil VARCHAR(20) NOT NULL CHECK (tipo_perfil IN ('CIDADAO', 'GESTOR', 'ADMIN')),
    cidade VARCHAR(100),
    uf CHAR(2),
    saldo_creditos_verdes INTEGER NOT NULL DEFAULT 0 CHECK (saldo_creditos_verdes >= 0),
    total_co2_evitado_kg DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (total_co2_evitado_kg >= 0),
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categoria_material (
    id_categoria SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    icone_url VARCHAR(255),
    descricao_curta TEXT,
    pontos_por_kg INTEGER NOT NULL DEFAULT 10 CHECK (pontos_por_kg >= 0),
    fator_co2_por_kg DECIMAL(6,2) NOT NULL DEFAULT 1.50 CHECK (fator_co2_por_kg >= 0),
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE guia_descarte (
    id_guia SERIAL PRIMARY KEY,
    id_categoria INTEGER NOT NULL REFERENCES categoria_material(id_categoria) ON DELETE CASCADE,
    titulo_item VARCHAR(150) NOT NULL,
    como_preparar TEXT NOT NULL,
    o_que_nao_fazer TEXT,
    nivel_cuidado VARCHAR(20) NOT NULL CHECK (nivel_cuidado IN ('BAIXO', 'MEDIO', 'ALTO', 'PERIGOSO')),
    imagem_url VARCHAR(255)
);

CREATE TABLE ecoponto (
    id_ecoponto UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_gestor UUID NOT NULL REFERENCES usuario(id_usuario) ON DELETE RESTRICT,
    nome_fantasia VARCHAR(150) NOT NULL,
    razao_social VARCHAR(150),
    cnpj VARCHAR(18),
    tipo_entidade VARCHAR(30) NOT NULL CHECK (tipo_entidade IN ('COOPERATIVA', 'ECOPONTO_MUNICIPAL', 'PONTO_PRIVADO', 'PEV')),
    telefone VARCHAR(20),
    email_contato VARCHAR(150),
    cep VARCHAR(9) NOT NULL,
    logradouro VARCHAR(150) NOT NULL,
    numero VARCHAR(20),
    bairro VARCHAR(100),
    cidade VARCHAR(100) NOT NULL,
    uf CHAR(2) NOT NULL,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    horario_funcionamento VARCHAR(150),
    regras_acesso TEXT,
    aceita_agendamento BOOLEAN NOT NULL DEFAULT FALSE,
    status_validacao VARCHAR(20) NOT NULL DEFAULT 'PENDENTE' CHECK (status_validacao IN ('PENDENTE', 'APROVADO', 'REJEITADO', 'INATIVO')),
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ecoponto_categoria (
    id_ecoponto UUID NOT NULL REFERENCES ecoponto(id_ecoponto) ON DELETE CASCADE,
    id_categoria INTEGER NOT NULL REFERENCES categoria_material(id_categoria) ON DELETE CASCADE,
    observacao_especifica VARCHAR(150),
    PRIMARY KEY (id_ecoponto, id_categoria)
);

CREATE TABLE descartes_registrados (
    id_descarte UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_usuario UUID NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
    id_ecoponto UUID NOT NULL REFERENCES ecoponto(id_ecoponto) ON DELETE RESTRICT,
    id_categoria INTEGER NOT NULL REFERENCES categoria_material(id_categoria) ON DELETE RESTRICT,
    peso_estimado_kg DECIMAL(8,2) NOT NULL CHECK (peso_estimado_kg > 0),
    creditos_gerados INTEGER NOT NULL DEFAULT 0,
    co2_evitado_kg DECIMAL(8,2) NOT NULL DEFAULT 0.00,
    codigo_validacao VARCHAR(30) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE', 'VALIDADO', 'CANCELADO')),
    observacao_usuario VARCHAR(255),
    data_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_validacao TIMESTAMP
);

CREATE TABLE parceiro_beneficio (
    id_beneficio UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titulo VARCHAR(150) NOT NULL,
    instituicao_parceira VARCHAR(150) NOT NULL,
    descricao TEXT NOT NULL,
    custo_creditos INTEGER NOT NULL CHECK (custo_creditos > 0),
    estoque_disponivel INTEGER NOT NULL DEFAULT 0 CHECK (estoque_disponivel >= 0),
    validade_ate DATE,
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE resgate_beneficio (
    id_resgate UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_usuario UUID NOT NULL REFERENCES usuario(id_usuario) ON DELETE RESTRICT,
    id_beneficio UUID NOT NULL REFERENCES parceiro_beneficio(id_beneficio) ON DELETE RESTRICT,
    creditos_debitados INTEGER NOT NULL CHECK (creditos_debitados > 0),
    voucher_codigo VARCHAR(30) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO', 'UTILIZADO', 'EXPIRADO')),
    data_resgate TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ecoponto_cidade_status ON ecoponto(cidade, status_validacao);
CREATE INDEX idx_descarte_usuario ON descartes_registrados(id_usuario);
CREATE INDEX idx_guia_categoria ON guia_descarte(id_categoria);