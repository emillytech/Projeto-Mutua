# Homologação da Sprint 2 e da entrega final

| Item | Registro |
| --- | --- |
| Projeto | Mútua, projeto final individual do programa Transforma Futuros |
| Versão de referência da Sprint 2 | `2d0c23b`, integrada à branch `feature/v5.4-oportunidades` |
| Resultado da Sprint 2 | Seis correções aprovadas, com compilação do backend e do frontend concluída |
| Entrega e apresentação | 14/12/2026 e 17/12/2026, respectivamente |

## Correções homologadas na Sprint 2

| Correção | Commit | Critério de homologação | Resultado |
| --- | --- | --- | --- |
| P03 — E-mail nas respostas | `5e4a9a9` | Respostas públicas sem campo de e-mail. Duplicidade retorna `409`. Edição com campo vazio preserva o endereço e edição com novo endereço persiste. | Aprovada |
| P04 — Visibilidade de rascunhos | `2d0c23b` | Rascunhos disponíveis ao criador pela identidade de demonstração, ausentes para outros perfis e nas consultas públicas. Projeto publicado ou concluído disponível nas consultas públicas. | Aprovada |
| P05 — Exclusão de usuários | `b56d3eb` | Mapeamento HTTP sem `DELETE /usuarios/{id}`, com cadastro, consulta e edição preservados. A checagem local usou `OPTIONS`. | Aprovada |
| P06 — Resposta a convites | `1bc6406` | Aceite e recusa em projeto ativo. Ambos retornam `409` após conclusão, preservando dados do convite e da equipe. | Aprovada |
| P07 — Última evidência ativa | `179d704` | A última evidência pode ser excluída de um rascunho. Em contribuição submetida, a exclusão é permitida com outra ativa e retorna `409` para a última, preservando revisão e validações na operação bloqueada. | Aprovada |
| P08 — Histórico dos projetos | `65e80c7` | `409` para projeto com tarefa ou vaga encerrada com candidatura, com preservação dos vínculos. `204` para projeto vazio e `404` na consulta posterior. | Aprovada |

## Evidências das homologações locais após a integração

As homologações locais do commit `2d0c23b` usaram registros descartáveis no schema `mutua_homologacao_sprint2`. Na execução `HML-2587fda274`, P03, P04, P05, P06 e P07 foram aprovadas. As linhas preexistentes das nove tabelas coincidiram com os snapshots. A execução foi interrompida durante P08 por uma correlação TCP inconclusiva.

P08 foi homologada separadamente na execução `HML-P08-233422c831`.

| Projeto | Cenário | Resultado observado |
| --- | --- | --- |
| `8` | Projeto com tarefa | HTTP `409` na exclusão, com os registros e vínculos preservados. |
| `9` | Projeto com vaga encerrada e candidatura | HTTP `409` na exclusão, com os registros e vínculos preservados. |
| `10` | Projeto vazio | HTTP `204` na exclusão, seguido de `404` na consulta. |

Ao final da execução de P08, as linhas preexistentes das nove tabelas coincidiram com os snapshots, incluindo os registros da execução `HML-2587fda274`.

## Homologação funcional integrada

Resultados fornecidos pela responsável pelo projeto a partir da homologação manual supervisionada de 1º e 2 de dezembro de 2026. A revisão documental conferiu a versão de referência e registrou esses resultados.

### Ambiente local

| Componente | Ambiente utilizado |
| --- | --- |
| Frontend | React/Vite, porta `5176` |
| Backend | Java/Spring Boot, porta `8082` |
| Banco | MySQL `8.4.11`, schema isolado `mutua_homologacao_sprint2` |
| Revisão homologada | `bb71d76`, branch `feature/v5.4-oportunidades` |

As portas correspondem ao ambiente da homologação. O [guia de execução local](../README.md#execução-local) mantém a configuração padrão do repositório.

### Fluxos aprovados

| Área | Evidência da homologação manual |
| --- | --- |
| Projetos | Criação, privacidade do projeto em `RASCUNHO`, publicação e visibilidade após publicar. |
| Vagas e participação | Cadastro e visualização de vagas, candidatura, aceitação e participação dos usuários. |
| Contribuições e evidências | Criação de contribuição, cadastro de evidência e submissão. A interface protegeu a última evidência ativa da contribuição submetida. |
| Validação | Impedimento de autovalidação, validação por participante autorizado e persistência da validação. |
| Experience Card | Visualização do cartão e recuperação após a falha temporária descrita abaixo. |
| Exclusão | Bloqueio de exclusão de projeto com vaga observado na interface, com os registros preservados. |

### Tratamento de erros e escopo da evidência

- **Exclusão de projeto com vaga.** A interface confirmou o bloqueio e os registros foram preservados. O status HTTP `409` não foi conferido diretamente no DevTools nesta rodada. A evidência de `409` das homologações anteriores permanece registrada na respectiva seção.
- **Experience Card.** A recuperação após uma falha HTTP `503` simulada foi aprovada. Após retirar a simulação, a nova tentativa carregou o cartão usando o backend real.

### Comparação antes e depois pela API

| Entidade | Antes | Depois | Novos | Removidos | Alterados |
| --- | ---: | ---: | ---: | ---: | ---: |
| Usuários | 7 | 7 | 0 | 0 | 0 |
| Projetos | 7 | 9 | 2 | 0 | 0 |
| Participações | 11 | 15 | 4 | 0 | 0 |
| Contribuições | 4 | 5 | 1 | 0 | 0 |
| Evidências | 3 | 4 | 1 | 0 | 0 |
| **Total nas cinco coleções** | **32** | **40** | **8** | **0** | **0** |

Nenhum registro preexistente das cinco coleções comparadas foi removido ou alterado. As cinco coleções totalizaram oito registros novos. A referência anterior a nove registros decorreu de um erro de soma no resumo preliminar, não de uma divergência comprovada nos dados. A persistência das validações foi observada no fluxo funcional, mas a coleção de validações não integrou esta comparação.

O alcance desta verificação são as cinco coleções retornadas pela API. Ela não constitui auditoria completa das nove tabelas do MySQL, nem reaproveita a evidência de snapshots da rodada anterior.

### Outras rodadas de teste e limitações

| Rodada | Escopo |
| --- | --- |
| Regressão automatizada anterior | Os 43 testes de backend descritos na seção [Testes automatizados e reexecução](#testes-automatizados-e-reexecução) pertencem à regressão anterior. |
| Auditoria visual | A auditoria partiu de `0e94c18`. A auditoria e as verificações dos ajustes de interface usaram navegador, API simulada e dados sintéticos. |
| Homologação funcional integrada | Os resultados desta seção vieram da execução manual supervisionada de `bb71d76` em 1º e 2 de dezembro, com frontend, backend e banco locais. |

O ambiente de demonstração usa um seletor de usuários, sem autenticação real. Os testes desta rodada foram locais. Uma implantação pública ou um ambiente de produção não foram comprovados.

## Testes automatizados e reexecução

Na regressão automatizada anterior à integração, os relatórios Surefire registraram **43 testes de backend**, com zero falhas, erros ou casos ignorados. As homologações locais realizadas após a integração têm seus resultados registrados nas seções correspondentes. Os 43 testes se distribuem assim:

| Classe | Casos | Cobertura |
| --- | ---: | --- |
| `RegrasBackendTests` | 12 | Regras de negócio |
| `UsuarioHttpTests` | 8 | Contratos HTTP de usuários |
| `ProjetoExclusaoHttpTests` | 5 | Contrato HTTP da exclusão de projetos |
| `MutuaBackendApplicationTests` | 1 | Carregamento do contexto Spring |
| `EscritasProjetoMySqlTests` | 17 | Escritas e integridade em MySQL descartável |

A compilação do frontend foi aprovada na regressão. O lint terminou com três avisos já existentes. Esses são resultados da regressão anterior. A etapa documental conferiu o código, a configuração e os relatórios disponíveis.

Classes e condições de execução estão no [diretório de testes do backend](../mutua-backend/src/test/java/com/mutua/backend/). Para rodar as três classes de regras e HTTP sem ativar a integração MySQL, siga o [README](../README.md#4-verificações-e-testes).

### Suíte de escritas em MySQL descartável

`EscritasProjetoMySqlTests` fica desativada por padrão. Ela só executa com `MUTUA_TESTE_MYSQL_ISOLADO=1`, configuração externa completa e verificação da sessão MySQL antes da preparação dos dados. A preparação limpa registros das tabelas da suíte e insere dados fictícios.

Provisione uma instância MySQL nova e descartável em `127.0.0.1:43561`, com `@@port` igual a `43561`. Use um diretório de dados próprio, sem reutilizar volumes, dados ou credenciais de outros ambientes. Crie um schema novo com o nome `mutuatest` seguido de 32 dígitos hexadecimais minúsculos, e instale nele a estrutura e as extensões da aplicação. O script base contém `USE mutua;`. Para preparar a cópia de teste, selecione o schema descartável e omita esse comando da cópia local do script. Os schemas `mutua` e `mutua_homologacao_sprint2` são rejeitados.

Na instância descartável, crie a tabela `MUTUA_TEST_ISOLATION` no schema recém-criado, com uma coluna `token CHAR(36) NOT NULL` e exatamente uma linha. O valor deve ser um UUID novo, distinto de `@@server_uuid`. Provisione uma conta dedicada com nome no formato `mutuatest_<sufixo>`, com sufixo de 1 a 16 letras minúsculas ou dígitos e senha independente. A conta deve ter apenas `SELECT, INSERT, UPDATE, DELETE` no schema de teste e `SELECT` em `performance_schema.data_locks` e `performance_schema.data_lock_waits` para as verificações de concorrência. A conta deve ter grants diretos, sem roles ou opção de delegação. Provisione schema, tabela de controle e conta com a administração da instância descartável, fora da suíte.

| Variável | Valor esperado |
| --- | --- |
| `MUTUA_TESTE_MYSQL_ISOLADO` | `1` somente para autorizar esta execução, após provisionar o ambiente. |
| `MUTUA_TESTE_MYSQL_SCHEMA` | Nome exclusivo do schema descartável. |
| `MUTUA_TESTE_MYSQL_USUARIO` | Nome da conta dedicada dessa instância. |
| `MUTUA_TESTE_MYSQL_SENHA` | Senha da conta dedicada, fornecida no ambiente do processo. |
| `MUTUA_TESTE_MYSQL_UUID` | Valor de `@@server_uuid` lido da instância descartável após o provisionamento. |
| `MUTUA_TESTE_MYSQL_MARCADOR` | UUID da linha de controle criada para esta execução. |

A suíte confere o schema, porta, UUID da instância, conta efetiva, permissões e marcador dentro da mesma transação da preparação. Erros nessa verificação interrompem o teste antes dos comandos de limpeza. Forneça os parâmetros apenas ao processo de teste e descarte a instância ao terminar. Mantenha a autorização desativada nos ambientes que preservam dados.
