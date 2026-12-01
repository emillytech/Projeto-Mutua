# Homologação da Sprint 2

| Item | Registro |
| --- | --- |
| Projeto | Mútua, projeto final individual do programa Transforma Futuros |
| Versão de referência | `2d0c23b`, integrada à branch `feature/v5.4-oportunidades` |
| Status informado após homologação | Seis correções aprovadas, com compilação do backend e do frontend concluída |
| Entrega e apresentação | 14/12/2026 e 17/12/2026, respectivamente |

## Correções homologadas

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

## Testes automatizados e reexecução

Na regressão automatizada anterior à integração, os relatórios Surefire registraram **43 testes de backend**, com zero falhas, erros ou casos ignorados. As homologações locais realizadas após a integração têm seus resultados registrados na seção anterior. Os 43 testes se distribuem assim:

| Classe | Casos | Cobertura |
| --- | ---: | --- |
| `RegrasBackendTests` | 12 | Regras de negócio |
| `UsuarioHttpTests` | 8 | Contratos HTTP de usuários |
| `ProjetoExclusaoHttpTests` | 5 | Contrato HTTP da exclusão de projetos |
| `MutuaBackendApplicationTests` | 1 | Carregamento do contexto Spring |
| `EscritasProjetoMySqlTests` | 17 | Escritas e integridade em MySQL descartável |

A compilação do frontend foi aprovada na regressão. O lint terminou com três avisos já existentes. Esses são resultados da regressão anterior. A etapa documental conferiu o código, a configuração e os relatórios disponíveis.

Classes e condições de execução estão no [diretório de testes do backend](../mutua-backend/src/test/java/com/mutua/backend/). Para rodar as três classes de regras e HTTP sem ativar a integração MySQL, siga o [README](../README.md#4-verificações-e-testes).

`EscritasProjetoMySqlTests` só é habilitada com `MUTUA_TESTE_MYSQL_ISOLADO=1`. Ela aponta para uma instância local de teste com porta e schema específicos, definidos nas anotações da classe, e limpa tabelas durante a preparação. Para reproduzir a suíte, provisione uma instância descartável com a estrutura compatível e confira esse destino antes de habilitá-la. Mantenha a variável desativada nos ambientes de desenvolvimento e homologação com dados que precisam ser preservados.
