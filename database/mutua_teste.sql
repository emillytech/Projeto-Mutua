
USE mutua;

-- Iniciar teste temporário
START TRANSACTION;

-- 1. Cadastrar usuários fictícios
INSERT INTO USUARIO (nome, email)
VALUES ('Emily Teste', 'emily.teste@exemplo.com');

SET @emily = LAST_INSERT_ID();

INSERT INTO USUARIO (nome, email)
VALUES ('João Teste', 'joao.teste@exemplo.com');

SET @joao = LAST_INSERT_ID();

-- 2. Criar projeto
INSERT INTO PROJETO
(idUSUARIO, titulo, descricao, contexto, status)
VALUES
(@emily, 'Projeto Teste', 'Projeto colaborativo de teste',
 'ACADEMICO', 'EM_ANDAMENTO');

SET @projeto = LAST_INSERT_ID();

-- 3. Registrar participações
INSERT INTO PARTICIPACAO
(idUSUARIO, idPROJETO, papel, status, dataConvite, dataResposta)
VALUES
(@emily, @projeto, 'Criadora', 'ACEITO', NOW(), NOW());

INSERT INTO PARTICIPACAO
(idUSUARIO, idPROJETO, papel, status, dataConvite, dataResposta)
VALUES
(@joao, @projeto, 'Desenvolvedor Backend',
 'ACEITO', NOW(), NOW());

SET @participacaoJoao = LAST_INSERT_ID();

-- 4. Registrar contribuição
INSERT INTO CONTRIBUICAO
(idPARTICIPACAO, titulo, descricao, tecnologias,
 situacao, revisao, dataCriacao, dataAtualizacao)
VALUES
(@participacaoJoao, 'API de usuários',
 'Implementação do CRUD de usuários',
 'Java, Spring Boot, MySQL',
 'SUBMETIDA', 1, NOW(), NOW());

SET @contribuicao = LAST_INSERT_ID();

-- 5. Adicionar evidência
INSERT INTO EVIDENCIA
(idCONTRIBUICAO, tipo, titulo, url)
VALUES
(@contribuicao, 'REPOSITORIO',
 'Código do projeto', 'https://github.com/exemplo/projeto');

-- 6. Registrar validação
INSERT INTO VALIDACAO
(idCONTRIBUICAO, idUSUARIO,
 revisaoContribuicao, dataValidacao)
VALUES
(@contribuicao, @emily, 1, NOW());

-- 7. Consultar as informações relacionadas
SELECT
    u.nome AS participante,
    p.titulo AS projeto,
    c.titulo AS contribuicao,
    e.url AS evidencia,
    v.revisaoContribuicao AS revisao_validada
FROM CONTRIBUICAO c
JOIN PARTICIPACAO pa ON c.idPARTICIPACAO = pa.id
JOIN USUARIO u ON pa.idUSUARIO = u.id
JOIN PROJETO p ON pa.idPROJETO = p.id
JOIN EVIDENCIA e ON e.idCONTRIBUICAO = c.id
JOIN VALIDACAO v ON v.idCONTRIBUICAO = c.id;

-- Desfazer os dados fictícios
ROLLBACK;
