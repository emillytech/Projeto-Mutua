
USE mutua;

-- 1. Usuários
CREATE TABLE USUARIO (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    tituloProfissional VARCHAR(100),
    bio VARCHAR(500),
    areaInteresse VARCHAR(100),
    cidade VARCHAR(100),
    estado CHAR(2)
);

-- 2. Projetos
CREATE TABLE PROJETO (
    id INT PRIMARY KEY AUTO_INCREMENT,
    idUSUARIO INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descricao VARCHAR(1000) NOT NULL,
    objetivo VARCHAR(500),
    contexto VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL,
    dataInicio DATE,
    dataFim DATE,

    CONSTRAINT fk_projeto_usuario
        FOREIGN KEY (idUSUARIO)
        REFERENCES USUARIO(id)
);

-- 3. Participações
CREATE TABLE PARTICIPACAO (
    id INT PRIMARY KEY AUTO_INCREMENT,
    idUSUARIO INT NOT NULL,
    idPROJETO INT NOT NULL,
    papel VARCHAR(100),
    descricaoPapel VARCHAR(300),
    status VARCHAR(20) NOT NULL,
    dataConvite DATETIME NOT NULL,
    dataResposta DATETIME,

    CONSTRAINT fk_participacao_usuario
        FOREIGN KEY (idUSUARIO)
        REFERENCES USUARIO(id),

    CONSTRAINT fk_participacao_projeto
        FOREIGN KEY (idPROJETO)
        REFERENCES PROJETO(id),

    CONSTRAINT uk_participacao_usuario_projeto
        UNIQUE (idUSUARIO, idPROJETO)
);

-- 4. Contribuições
CREATE TABLE CONTRIBUICAO (
    id INT PRIMARY KEY AUTO_INCREMENT,
    idPARTICIPACAO INT NOT NULL,
    titulo VARCHAR(150),
    descricao VARCHAR(1500),
    tecnologias VARCHAR(500),
    situacao VARCHAR(20) NOT NULL,
    revisao INT NOT NULL,
    dataCriacao DATETIME NOT NULL,
    dataAtualizacao DATETIME NOT NULL,
    excluidaEm DATETIME,

    CONSTRAINT fk_contribuicao_participacao
        FOREIGN KEY (idPARTICIPACAO)
        REFERENCES PARTICIPACAO(id)
);

-- 5. Evidências
CREATE TABLE EVIDENCIA (
    id INT PRIMARY KEY AUTO_INCREMENT,
    idCONTRIBUICAO INT NOT NULL,
    tipo VARCHAR(30) NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    url VARCHAR(1000) NOT NULL,
    descricao VARCHAR(300),
    excluidaEm DATETIME NULL,

    CONSTRAINT fk_evidencia_contribuicao
        FOREIGN KEY (idCONTRIBUICAO)
        REFERENCES CONTRIBUICAO(id)
);

-- 6. Validações
CREATE TABLE VALIDACAO (
    id INT PRIMARY KEY AUTO_INCREMENT,
    idCONTRIBUICAO INT NOT NULL,
    idUSUARIO INT NOT NULL,
    revisaoContribuicao INT NOT NULL,
    dataValidacao DATETIME NOT NULL,
    revogadaEm DATETIME,

    CONSTRAINT fk_validacao_contribuicao
        FOREIGN KEY (idCONTRIBUICAO)
        REFERENCES CONTRIBUICAO(id),

    CONSTRAINT fk_validacao_usuario
        FOREIGN KEY (idUSUARIO)
        REFERENCES USUARIO(id),

    CONSTRAINT uk_validacao_usuario_revisao
        UNIQUE (
            idCONTRIBUICAO,
            idUSUARIO,
            revisaoContribuicao
        )
);

-- Conferir as tabelas
SHOW TABLES;
