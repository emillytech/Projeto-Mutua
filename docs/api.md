# API REST e regras de negócio

Contratos da Sprint 2 conferidos na revisão `bb71d76`. Os caminhos abaixo são relativos à API direta em `http://127.0.0.1:8080` na execução local padrão. Pelo Vite, use o prefixo `/api`. Envie corpos JSON com `Content-Type: application/json`.

Os campos `idUsuario` e `idSolicitante` identificam o perfil selecionado na demonstração. Os serviços aplicam as regras de negócio com esses valores, sem autenticação real. A API deve ser usada localmente com dados fictícios.

**Códigos de resposta.** `200` indica consulta ou atualização com corpo, `201` indica criação e `204` indica sucesso sem corpo. Conforme a operação, `400` indica entrada inválida, `403` indica que o perfil informado não pode executar a ação, `404` indica recurso inexistente ou indisponível para aquela consulta, `409` indica conflito de estado ou de dados e `405` indica método indisponível.

## Usuários e pessoas

| Método e caminho | Entrada ou resultado |
| --- | --- |
| `GET /usuarios` | Lista de perfis no DTO `UsuarioPublico`, sem e-mail. |
| `GET /usuarios/{id}` | Perfil no mesmo DTO. |
| `POST /usuarios` | `201`. JSON com `nome` e `email` obrigatórios e campos de perfil opcionais. |
| `PUT /usuarios/{id}?idUsuario={ator}` | `200`. JSON com `nome` e campos de perfil. O ator deve corresponder ao perfil editado. |
| `GET /pessoas` | Lista de resumos de perfis. |
| `GET /pessoas/nomes` | Pares `id` e `nome`. |
| `GET /pessoas/{id}` | Perfil visitável, com `idSolicitante` opcional. |

Campos de perfil: `tituloProfissional`, `bio`, `areaInteresse`, `habilidades`, `cidade` e `estado`. E-mail duplicado gera `409`. Omitir o e-mail ou deixá-lo vazio na edição preserva o valor já cadastrado. A consulta pública, o cadastro e a edição usam respostas sem o campo `email`. `DELETE /usuarios/{id}` está indisponível no MVP.

## Projetos e participações

| Método e caminho | Entrada ou resultado |
| --- | --- |
| `GET /projetos`, `GET /projetos/{id}` | Aceitam `idSolicitante` opcional para incluir os rascunhos do criador informado. |
| `POST /projetos` | `201`. JSON com `idUsuario` do criador e dados do projeto. |
| `PUT /projetos/{id}?idUsuario={ator}` | `200`. JSON com os dados do projeto. |
| `DELETE /projetos/{id}?idUsuario={ator}` | `204` se a exclusão for permitida. |
| `GET /participacoes`, `GET /participacoes/{id}` | Lista ou detalhe da participação. |
| `GET /participacoes/{id}/experience-card` | Participação elegível para a página de experiência. `{id}` é o ID da participação. |
| `POST /participacoes?idSolicitante={ator}` | `201`. JSON com `idProjeto`, `idUsuario` do convidado e, opcionalmente, `papel` e `descricaoPapel`. |
| `PATCH /participacoes/{id}/resposta?idSolicitante={ator}` | `200`. JSON com `aceitar` booleano. |
| `PUT /participacoes/{id}?idSolicitante={ator}` | `200`. JSON com `papel` e `descricaoPapel`. |
| `DELETE /participacoes/{id}?idSolicitante={ator}` | `204`. Remove o convite ou registra a participação como `REMOVIDA`, conforme o histórico. |

- Projetos exigem `titulo`, `descricao`, `contexto` e `status`. `objetivo`, `dataInicio` e `dataFim` são opcionais. Datas usam `AAAA-MM-DD`. Quando ambas são informadas, o término deve ser igual ou posterior ao início.
- Rótulos legíveis na interface, como **Acadêmico** e **Documento**, mantêm os valores do contrato em JSON, como `ACADEMICO` em `contexto` e `DOCUMENTO` em `tipo` de evidência.
- O criador recebe uma participação `ACEITA` automaticamente. Só o criador informado pode editar ou excluir o projeto. A atualização permite manter o status ou avançar de `RASCUNHO` para `EM_ANDAMENTO` e depois para `CONCLUIDO`.
- As consultas públicas retornam projetos `EM_ANDAMENTO` ou `CONCLUIDO`. Um rascunho solicitado por outro perfil ou sem `idSolicitante` retorna `404` no detalhe.
- A exclusão de projeto retorna `409` se houver outro participante, contribuição (inclusive excluída logicamente), tarefa ou vaga (inclusive encerrada). No caso permitido, o serviço remove a participação automática do criador antes do projeto.
- Só o criador pode enviar convites, editar papéis ou remover participações. Só o convidado pode aceitar ou recusar um convite `PENDENTE`. Tanto o envio quanto a resposta exigem projeto `EM_ANDAMENTO`. A participação do próprio criador fica protegida de remoção.
- O Experience Card exige participação `ACEITA` e projeto em andamento ou concluído. A página React `/experiencias/:id` reúne dados da participação, do projeto e das contribuições submetidas. As confirmações exibidas como ativas correspondem à revisão atual.

## Vagas, candidaturas e tarefas

Nas operações abaixo, informe `idSolicitante` na query quando indicado.

| Método e caminho | Entrada ou resultado |
| --- | --- |
| `GET /oportunidades`, `GET /oportunidades/{vaga}` | Consulta das oportunidades disponíveis. |
| `GET /oportunidades/projetos/{projeto}?idSolicitante={ator}` | Gerenciamento das vagas pelo criador. |
| `POST /oportunidades/projetos/{projeto}?idSolicitante={ator}` | `201`. JSON com `funcao`, `descricao`, `tecnologias`, `area`, `quantidade`, `modalidade`, `condicoes` e `remunerada`. |
| `PATCH /oportunidades/{vaga}/encerramento?idSolicitante={ator}` | `204`. Encerra a vaga. |
| `GET /oportunidades/minhas-candidaturas?idSolicitante={ator}` | Candidaturas do perfil informado. |
| `GET /oportunidades/{vaga}/candidaturas?idSolicitante={ator}` | Candidaturas recebidas na vaga, para o criador. |
| `POST /oportunidades/{vaga}/candidaturas?idSolicitante={ator}` | `201`. JSON com `motivacao`. |
| `PATCH /oportunidades/{vaga}/candidaturas/{id}/decisao?idSolicitante={ator}` | `204`. JSON com `aceitar` booleano, enviado pelo criador. |
| `PATCH /oportunidades/{vaga}/candidaturas/{id}/cancelamento?idSolicitante={ator}` | `204`. Cancela candidatura pendente, pelo candidato. |
| `GET /projetos/{projeto}/tarefas?idSolicitante={ator}` | Tarefas para o criador ou integrantes aceitos. |
| `POST /projetos/{projeto}/tarefas?idSolicitante={ator}` | `201`. JSON com `titulo`, `descricao`, `estado` e, opcionalmente, `idResponsavel` e `prazo`. |
| `PUT /projetos/{projeto}/tarefas/{id}?idSolicitante={ator}` | `200`. Mesmo formato do cadastro. |
| `PATCH /projetos/{projeto}/tarefas/{id}/estado?idSolicitante={ator}` | `200`. JSON com `estado`. |
| `PATCH /projetos/{projeto}/tarefas/{id}/contribuicao?idSolicitante={ator}` | `200`. JSON com `idContribuicao` ou valor nulo para desvincular. |
| `DELETE /projetos/{projeto}/tarefas/{id}?idSolicitante={ator}` | `204`. Exclui tarefa. |

- Modalidades de vaga: `REMOTA`, `PRESENCIAL` e `HIBRIDA`. A quantidade deve ser positiva e `remunerada` é booleano. A publicação exige projeto em andamento. A candidatura e seu aceite exigem vaga aberta, lugares disponíveis e projeto em andamento. O aceite cria ou atualiza uma participação para `ACEITA`. O candidato pode cancelar sua própria candidatura pendente.
- Estados de tarefa: `A_FAZER`, `EM_ANDAMENTO` e `CONCLUIDA`. Apenas o criador cadastra, edita ou exclui tarefas, e qualquer alteração exige projeto em andamento. `idResponsavel` é o ID de uma participação aceita no mesmo projeto. O responsável pode mudar o estado de sua tarefa e vincular uma contribuição de sua autoria após concluí-la. O criador pode administrar o vínculo. A contribuição precisa pertencer ao mesmo projeto.

## Contribuições, evidências e validações

| Método e caminho | Entrada ou resultado |
| --- | --- |
| `GET /contribuicoes`, `GET /contribuicoes/{id}` | Lista ou detalhe de contribuição ativa. |
| `POST /contribuicoes?idUsuario={ator}` | `201`. JSON com `idParticipacao`, `titulo` e, opcionalmente, `descricao` e `tecnologias`. |
| `PUT /contribuicoes/{id}?idUsuario={ator}` | `200`. JSON com `titulo`, `descricao` e `tecnologias`. |
| `DELETE /contribuicoes/{id}?idUsuario={ator}` | `204`. Exclusão lógica. |
| `POST /contribuicoes/{id}/submeter` | `200`. JSON com `idUsuario`. |
| `GET /evidencias`, `GET /evidencias/{id}` | Lista ou detalhe de evidência ativa associada a contribuição ativa. |
| `POST /evidencias?idUsuario={ator}` | `201`. JSON com `idContribuicao`, `tipo`, `titulo`, `url` e `descricao` opcional. |
| `PUT /evidencias/{id}?idUsuario={ator}` | `200`. JSON com `tipo`, `titulo`, `url` e `descricao` opcional. |
| `DELETE /evidencias/{id}?idUsuario={ator}` | `204`. Exclusão lógica, sujeita à exigência de evidência ativa. |
| `GET /validacoes`, `GET /validacoes/{id}` | Lista ou detalhe dos registros de validação. |
| `GET /validacoes/contribuicao/{idContribuicao}` | Histórico de validações da contribuição. |
| `GET /validacoes/contribuicao/{idContribuicao}/ativas/contagem` | Número de validações ativas na revisão atual. |
| `POST /validacoes` | `201`. JSON com `idContribuicao`, `idUsuario` do validador e `revisaoEsperada`. |
| `PATCH /validacoes/{id}/revogacao` | `200`. JSON com `idUsuario` de quem registrou a validação. |

- Contribuições começam em `RASCUNHO`, revisão 1. Escritas em uma contribuição ou em suas evidências exigem autoria, participação aceita e projeto em andamento. Para submeter, a contribuição deve estar em rascunho e conter título, descrição e ao menos uma evidência ativa.
- Evidências usam URL `http` ou `https`. Tipos aceitos: `REPOSITORIO`, `DEPLOY`, `FIGMA`, `DOCUMENTO`, `APRESENTACAO`, `VIDEO` e `OUTRO`. Excluir a última evidência ativa de uma contribuição submetida retorna `409` antes de alterar os dados.
- Atualizar uma contribuição submetida ou criar, atualizar ou excluir uma de suas evidências quando permitido incrementa a revisão. Validações de revisões anteriores permanecem no histórico.
- Uma validação exige contribuição submetida, revisão esperada correspondente e outro participante aceito no mesmo projeto. Cada validador pode manter uma confirmação ativa por revisão e revogar sua própria validação.

## Implementação

Os caminhos e parâmetros estão nos [controllers](../mutua-backend/src/main/java/com/mutua/backend/controller/). Os campos de entrada e saída estão nos [DTOs](../mutua-backend/src/main/java/com/mutua/backend/dto/) e, para o cadastro de usuário, no [modelo Usuario](../mutua-backend/src/main/java/com/mutua/backend/model/Usuario.java). As verificações de negócio estão nos [services](../mutua-backend/src/main/java/com/mutua/backend/service/) e as consultas nos [repositórios](../mutua-backend/src/main/java/com/mutua/backend/repository/).
