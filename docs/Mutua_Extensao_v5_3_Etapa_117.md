# Mútua v5.3 — Adendo revisado da Etapa 117

Entrega 1 do projeto final individual, com prazo em 14/12/2026. Este adendo registra a evolução da descoberta de colaboradores sobre a v5.2.

| Área | Entrega da Etapa 117 |
|---|---|
| Pessoas | Parte do diretório navegável e encontra perfis por nome, título, área, habilidades informadas e tecnologias registradas em contribuições de experiências visitáveis. |
| Perfil | Exibe apresentação, área, localização, habilidades informadas e tecnologias usadas em projetos em seções próprias. O e-mail fica fora da projeção visitável. |
| Experiência | Liga perfil, projeto e Experience Card em ambos os sentidos. A experiência visitável exige participação aceita e projeto em andamento ou concluído. |
| Convites | O criador demonstrativo pode abrir o fluxo existente com a pessoa selecionada quando o projeto está em andamento e a pessoa ainda não tem participação registrada. |
| Banco | Migração aditiva e reexecutável para `USUARIO.habilidades VARCHAR(300) NULL`, aplicada explicitamente antes de iniciar o backend com validação de schema. |

## Critérios de aceite

1. Em **Pessoas**, pesquisar por cada campo, inclusive uma tecnologia presente somente em uma contribuição. A busca ignora acentos e maiúsculas e aceita combinar termos de campos diferentes. O diretório apresenta estados de carregamento, erro e ausência de resultados.
2. A tecnologia entra na busca e no perfil apenas quando a contribuição está `SUBMETIDA`, sem exclusão lógica, vinculada a participação `ACEITA` em projeto `EM_ANDAMENTO` ou `CONCLUIDO`. Rascunhos de contribuição ou projeto, contribuições excluídas e participações pendentes, recusadas ou removidas ficam fora.
3. **Habilidades informadas pela pessoa** vêm do campo opcional editável em **Meu perfil**, de até 300 caracteres. **Tecnologias usadas em projetos** vêm dos registros de contribuição. A submissão registra o uso informado no projeto e não certifica competência. O Experience Card mantém evidências e estado das confirmações.
4. As três rotas da jornada de Pessoas omitem o e-mail. A lista auxiliar de nomes retorna apenas ID e nome. Perfil inexistente retorna 404.
5. Conferir links entre perfil, projeto e Experience Card, além do envio e aceite de convite pelas telas existentes. Após o aceite, um projeto em andamento aparece nas experiências.
6. Rodar a migração duas vezes em uma cópia descartável. Ambas devem terminar com a coluna compatível e os registros existentes preservados. O backend deve iniciar apontado explicitamente a esse schema com `ddl-auto=validate`.

## Migração, backup e recuperação

1. Antes de executar, confirme instância, porta e schema com `SELECT @@hostname, @@port, DATABASE();`. Ensaie em instância descartável com dados fictícios. Use a versão revisada de `database/mutua_v5_3_perfil.sql`.
2. Na integração autorizada, suspenda gravações durante o backup e a migração. Gere o dump lógico do schema selecionado e verifique o código de saída e a restauração em um schema separado. Use nomes reais em lugar dos parâmetros de exemplo. No Windows, `--result-file` grava pelo próprio cliente.

   ```powershell
   mysqldump --host=HOST --port=PORTA --user=USUARIO_BACKUP --password --single-transaction --no-tablespaces --routines --triggers --events --result-file=C:/backups/mutua-pre-117.sql SCHEMA_ALVO
   mysql --host=HOST_RESTORE --port=PORTA_RESTORE --user=USUARIO_RESTORE --password --database=SCHEMA_RESTORE --execute="source C:/backups/mutua-pre-117.sql"
   ```

3. Execute uma sessão de migração por vez com uma conta autorizada a consultar o schema, alterar a tabela e criar, executar e remover a rotina auxiliar do script. Reserve o nome `mutua_v53_etapa117_habilidades` para esta migração. Confira o caminho e execute com o cliente MySQL, sem `--force`.

   ```powershell
   mysql --host=HOST --port=PORTA --user=USUARIO_MIGRACAO --password --default-character-set=utf8mb4 --database=SCHEMA_ALVO --execute="source C:/copia/database/mutua_v5_3_perfil.sql"
   ```

4. Exija execução bem-sucedida. Confira `SHOW FULL COLUMNS FROM USUARIO LIKE 'habilidades';` e valide tipo `varchar(300)`, coluna anulável e padrão `NULL`. Confira a contagem de usuários e os registros de controle. O script preserva valores existentes na reexecução e interrompe diante de uma definição incompatível. Depois de sucesso, a rotina auxiliar é removida.
5. Inicie Spring Boot com `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` e `SPRING_DATASOURCE_PASSWORD` definidos para o destino confirmado e mantenha `SPRING_JPA_HIBERNATE_DDL_AUTO=validate`. Use a configuração local da credencial da aplicação. Faça os testes de fumaça antes de liberar gravações.
6. Em caso de erro, mantenha as gravações suspensas e inspecione a coluna e a rotina auxiliar. O MySQL confirma o DDL implicitamente. Se a execução foi interrompida ou houve falha transitória e o schema está consistente, o script pode ser reexecutado. Em caso de incompatibilidade, preserve a coluna e seus dados para análise. Se for necessário voltar à v5.2, use os arquivos da v5.2 e a restauração pré-migração já validada em schema separado. Confira os dados antes de redirecionar a aplicação. Se houve gravações após o backup, preserve uma cópia do estado atual e reconcilie essas gravações antes de qualquer troca.

## Limites da demonstração

A identidade é simulada e o uso é local, com dados fictícios. A busca filtra o diretório no navegador e as regras de visibilidade pertencem à jornada demonstrativa. Chat, feed, seguidores e matching ficam fora da Etapa 117.
