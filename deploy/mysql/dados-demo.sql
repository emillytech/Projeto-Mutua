-- Dados fictícios para o ambiente temporário. Os links usam um domínio reservado.
START TRANSACTION;

INSERT INTO USUARIO (id, nome, email, tituloProfissional, bio, areaInteresse, habilidades)
VALUES
    (1, 'Rafael Nunes', 'rafael.nunes@example.com', 'Desenvolvedor de software',
     'Organiza projetos colaborativos e apoia quem está começando.', 'Tecnologia', 'Java, Spring Boot, MySQL'),
    (2, 'Lia Prado', 'lia.prado@example.com', 'Desenvolvedora frontend',
     'Cria interfaces acessíveis e gosta de testar protótipos com a equipe.', 'Tecnologia', 'React, JavaScript, CSS'),
    (3, 'Camila Reis', 'camila.reis@example.com', 'Designer de produto',
     'Trabalha com pesquisa, protótipos e documentação de decisões.', 'Design', 'Figma, Prototipação, Acessibilidade'),
    (4, 'Gabriel Moraes', 'gabriel.moraes@example.com', 'Analista de dados',
     'Organiza informações para torná-las fáceis de encontrar e usar.', 'Dados', 'Python, SQL, Análise de dados');

INSERT INTO PROJETO (id, idUSUARIO, titulo, descricao, objetivo, contexto, status, dataInicio)
VALUES
    (1, 1, 'Mapa de Oficinas do Bairro', 'Catálogo digital de oficinas comunitárias, com filtros por tema e horário.',
     'Facilitar a descoberta de atividades acessíveis à comunidade.', 'VOLUNTARIO', 'EM_ANDAMENTO', CURRENT_DATE - INTERVAL 14 DAY),
    (2, 3, 'Biblioteca Aberta', 'Protótipo de um catálogo colaborativo de materiais de estudo.',
     'Reunir materiais gratuitos e facilitar a busca por assunto.', 'ACADEMICO', 'EM_ANDAMENTO', CURRENT_DATE - INTERVAL 7 DAY);

INSERT INTO PARTICIPACAO (id, idUSUARIO, idPROJETO, papel, descricaoPapel, status, dataConvite, dataResposta)
VALUES
    (1, 1, 1, 'Criador', 'Responsável pela criação do projeto', 'ACEITA', NOW() - INTERVAL 14 DAY, NOW() - INTERVAL 14 DAY),
    (2, 2, 1, 'Desenvolvedora frontend', 'Constrói a interface do catálogo', 'ACEITA', NOW() - INTERVAL 12 DAY, NOW() - INTERVAL 11 DAY),
    (3, 3, 2, 'Criador', 'Responsável pela criação do projeto', 'ACEITA', NOW() - INTERVAL 7 DAY, NOW() - INTERVAL 7 DAY),
    (4, 4, 2, 'Analista de dados', 'Propõe a classificação dos materiais', 'PENDENTE', NOW(), NULL);

INSERT INTO CONTRIBUICAO (id, idPARTICIPACAO, titulo, descricao, tecnologias, situacao, revisao, dataCriacao, dataAtualizacao)
VALUES
    (1, 2, 'Interface de busca das oficinas', 'Implementei a listagem responsiva e os filtros por tema.',
     'React, CSS', 'SUBMETIDA', 1, NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 2 DAY);

INSERT INTO EVIDENCIA (idCONTRIBUICAO, tipo, titulo, url, descricao)
VALUES
    (1, 'DOCUMENTO', 'Registro da implementação', 'https://example.com/#mapa-de-oficinas',
     'Link ilustrativo da demonstração para o registro de filtros e estados da interface.');

INSERT INTO VALIDACAO (idCONTRIBUICAO, idUSUARIO, revisaoContribuicao, dataValidacao)
VALUES (1, 1, 1, NOW() - INTERVAL 1 DAY);

INSERT INTO TAREFA (idPROJETO, idRESPONSAVEL, idCONTRIBUICAO, titulo, descricao, estado, prazo)
VALUES
    (1, 2, 1, 'Construir a busca de oficinas', 'Implementar filtros e navegação pelo catálogo.', 'CONCLUIDA', CURRENT_DATE - INTERVAL 1 DAY),
    (1, 2, NULL, 'Revisar acessibilidade', 'Conferir a navegação por teclado e o contraste dos filtros.', 'A_FAZER', CURRENT_DATE + INTERVAL 5 DAY);

INSERT INTO VAGA_PROJETO (idPROJETO, funcao, descricao, tecnologias, area, quantidade, modalidade, condicoes, remunerada, aberta)
VALUES
    (2, 'Frontend React', 'Colaborar na interface do catálogo de materiais de estudo.',
     'React, JavaScript, CSS', 'Tecnologia', 1, 'REMOTA', 'Colaboração voluntária com horários flexíveis.', FALSE, TRUE);

COMMIT;
