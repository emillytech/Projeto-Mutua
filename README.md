# Mútua

**Conecte talentos. Crie oportunidades.**

Projeto final individual do programa Transforma Futuros, desenvolvido por **Emily Lopes**.

Quem está começando ou mudando de carreira costuma reunir experiências em projetos acadêmicos, bootcamps, hackathons e iniciativas independentes. As entregas ficam espalhadas em repositórios, documentos e outras ferramentas, o que dificulta mostrar a contribuição de cada pessoa. Quem tem pouco acesso a redes profissionais enfrenta uma barreira adicional para dar visibilidade a esse trabalho.

A Mútua conecta pessoas a projetos e oportunidades de colaboração. Na plataforma, participantes registram suas contribuições e evidências, dando visibilidade ao trabalho e permitindo que a equipe reconheça as entregas. O **Experience Card** apresenta o papel da pessoa, suas contribuições e as confirmações da equipe. A proposta se relaciona ao **ODS 8** (Trabalho Decente e Crescimento Econômico) por apoiar a apresentação de experiências profissionais, e ao **ODS 10** (Redução das Desigualdades) por criar outra forma de dar visibilidade a experiências de quem tem pouco histórico formal ou acesso limitado a redes de contatos.

## Funcionalidades

| Módulo | O que o MVP oferece |
| --- | --- |
| Pessoas e perfis | Cadastro, consulta de perfis e edição do perfil selecionado, com habilidades e áreas de interesse. |
| Projetos | Criação, consulta, edição, publicação, conclusão e exclusão condicionada à ausência de vínculos históricos. |
| Participações | Convites, aceite, recusa, edição de papel e remoção com preservação do histórico quando aplicável. |
| Oportunidades | Publicação e encerramento de vagas, candidatura, decisão do criador e cancelamento pelo candidato. |
| Tarefas | Cadastro, edição, exclusão, atribuição a participante aceito, atualização de estado e vínculo com contribuição. |
| Contribuições e evidências | Criação, consulta, edição e exclusão lógica. Submissão de contribuições com evidências por link. |
| Validações e experiências | Confirmação de contribuições por outros integrantes, revogação, controle de revisões e Experience Card. |

Os três CRUDs demonstrados na Sprint 2 foram **projeto**, **contribuição** e **evidência**. A exclusão de usuários está desabilitada no MVP.

## Arquitetura

```mermaid
flowchart LR
    UI[React e React Router] -->|HTTP /api| Vite[Proxy do Vite em desenvolvimento]
    Vite -->|HTTP e JSON| API[Spring Boot]
    API -->|Spring Data JPA e JDBC| DB[(MySQL)]
```

| Diretório | Conteúdo |
| --- | --- |
| [mutua-frontend/](mutua-frontend/) | Interface React, páginas, componentes e cliente HTTP. |
| [mutua-backend/](mutua-backend/) | API REST em Java, controllers, services, repositórios, DTOs e testes. |
| [database/](database/) | Estrutura SQL inicial, extensões de schema e scripts auxiliares. |
| [docs/](docs/) | Referência da API, relatório de homologação e documentação histórica de escopo. |

## Execução local

### Pré-requisitos

- Git e **JDK 25**, conforme o [POM](mutua-backend/pom.xml). O Maven Wrapper baixa a distribuição configurada na primeira execução.
- **Node.js 22.22.0 ou superior** e npm, conforme os requisitos efetivos das dependências no [lockfile](mutua-frontend/package-lock.json).
- **MySQL Server e cliente MySQL**. O ambiente de homologação utiliza a série 8.4.
- Portas locais livres: **3306** para o MySQL, **8080** para o backend e **5173** para o Vite.
- Acesso aos repositórios de dependências do Maven e npm na primeira instalação.

Os comandos a seguir partem da raiz do checkout e usam Windows PowerShell. Use dados fictícios e uma instância local de desenvolvimento. Para ambiente existente, confirme o destino, preserve um backup com restauração validada e consulte as instruções de [migração da v5.3](docs/Mutua_Extensao_v5_3_Etapa_117.md).

### 1. Preparar o MySQL

Em uma instância nova, abra o cliente MySQL a partir da raiz do repositório com uma conta administradora. O cliente pede a senha localmente.

```powershell
mysql --host=localhost --port=3306 --user=root --password
```

Se `mysql.exe` não estiver no `PATH`, chame o executável pelo caminho completo. Ajuste a pasta caso a instalação seja diferente.

```powershell
& 'C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe' --host=localhost --port=3306 --user=root --password
```

Crie um schema novo. Se `mutua` já existir, pare e confira a instância e a estrutura antes de prosseguir. No console do MySQL, execute os scripts **um por vez** e só avance se a etapa anterior terminar sem erro.

```sql
CREATE DATABASE mutua CHARACTER SET utf8mb4;
USE mutua;
SELECT @@hostname, @@port, DATABASE();

SOURCE database/mutua_estrutura.sql
SOURCE database/mutua_v5_3_perfil.sql
SOURCE database/mutua_v5_4_tarefas.sql
SOURCE database/mutua_v5_4_oportunidades.sql

SHOW TABLES;
SHOW COLUMNS FROM USUARIO LIKE 'habilidades';
```

O script de estrutura inclui `USE mutua`. Os scripts de extensão usam o schema selecionado na sessão. Ao final, devem existir nove tabelas e a coluna `USUARIO.habilidades`. O script `mutua_teste.sql` é auxiliar e termina em `ROLLBACK`. O ambiente recém-criado começa sem dados de demonstração persistidos.

Provisione uma conta local exclusiva para a aplicação. O exemplo usa o nome esperado pelo backend e pede ao MySQL que gere a senha. Guarde-a apenas no ambiente local. Se a conta já existir, verifique a configuração atual e utilize a credencial provisionada.

```sql
CREATE USER 'mutua_app'@'localhost' IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE ON mutua.* TO 'mutua_app'@'localhost';
```

### 2. Iniciar o backend

Em um terminal PowerShell aberto na raiz do checkout:

```powershell
Set-Location mutua-backend
$env:SERVER_ADDRESS = '127.0.0.1'
$env:SERVER_PORT = '8080'
$senhaMutua = Read-Host 'Senha local do MySQL para a Mútua' -AsSecureString
try {
    $env:MUTUA_DB_PASSWORD = [System.Net.NetworkCredential]::new('', $senhaMutua).Password
    .\mvnw.cmd spring-boot:run
} finally {
    Remove-Item Env:MUTUA_DB_PASSWORD -ErrorAction SilentlyContinue
    $senhaMutua.Dispose()
}
```

Em sistemas com shell POSIX, use `sh ./mvnw spring-boot:run` com as mesmas variáveis de ambiente. O padrão em [application.properties](mutua-backend/src/main/resources/application.properties) é `jdbc:mysql://localhost:3306/mutua` com o usuário `mutua_app`. Em uma instalação com outra URL ou outro usuário, use `SPRING_DATASOURCE_URL` e `SPRING_DATASOURCE_USERNAME` naquele terminal. Mantenha `spring.jpa.hibernate.ddl-auto=validate`. Uma falha de validação indica que a estrutura precisa ser conferida antes de iniciar a aplicação.

### 3. Instalar e iniciar o frontend

Em outro terminal, partindo da raiz:

```powershell
Set-Location mutua-frontend
npm.cmd ci
$env:NODE_OPTIONS = '--dns-result-order=ipv4first'
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Abra **http://127.0.0.1:5173**. O cliente React usa `/api` e o [Vite](mutua-frontend/vite.config.js) encaminha as chamadas para `http://localhost:8080`, removendo o prefixo. O ajuste de DNS no terminal do Vite prioriza IPv4, de acordo com o endereço usado para iniciar o backend. Se usar outra porta no Spring Boot, confira se o destino efetivo do proxy aponta para a mesma instância.

Para verificar a comunicação sem escrever no banco:

```powershell
Invoke-RestMethod 'http://127.0.0.1:8080/usuarios'
Invoke-RestMethod 'http://127.0.0.1:5173/api/usuarios'
```

As duas chamadas devem retornar HTTP 200 e a mesma coleção. Ela pode estar vazia em um schema recém-criado. Para a demonstração, cadastre perfis fictícios pela interface.

### 4. Verificações e testes

No backend, a partir de `mutua-backend/`:

```powershell
.\mvnw.cmd '-Dtest=RegrasBackendTests,UsuarioHttpTests,ProjetoExclusaoHttpTests' test
.\mvnw.cmd -DskipTests package
```

Essas classes cobrem regras de negócio, contratos HTTP de usuários e exclusão de projetos. Para a compilação do frontend e a análise estática, rode os comandos abaixo em `mutua-frontend/`, após instalar as dependências:

```powershell
npm.cmd run build
npm.cmd run lint
```

O teste `MutuaBackendApplicationTests` carrega o contexto Spring e requer um MySQL com schema válido e conexão configurada. Execute-o apenas com ambiente de teste preparado. A suíte `EscritasProjetoMySqlTests` depende de uma instância **descartável** com schema de uso exclusivo, conta restrita e autorização explícita. Ela limpa tabelas para montar seus cenários após verificar a sessão. Consulte a [nota sobre testes de integração](docs/homologacao-sprint-2.md#testes-automatizados-e-reexecução) antes de ativá-la.

## Limitações e cuidados

- O seletor de perfis simula a identidade por IDs enviados pelo cliente. As regras do MVP comparam esses IDs com os registros do banco. O seletor não autentica a pessoa que usa o perfil e a aplicação deve permanecer em ambiente local com dados fictícios.
- Rascunhos ficam fora das consultas públicas de projetos. As consultas com `idSolicitante` podem incluir os rascunhos daquele criador no fluxo de demonstração.
- Respostas públicas de usuários omitem o e-mail. No formulário de perfil, deixar **Novo e-mail** em branco preserva o valor cadastrado.
- Evidências são links. As validações representam confirmações entre integrantes da equipe e o Experience Card é uma página da aplicação.
- O build do React gera arquivos estáticos. Uma hospedagem precisa configurar o roteamento da SPA e encaminhar `/api` à API. O proxy descrito aqui atende ao servidor de desenvolvimento.

## Documentação da entrega

- [API REST e regras de negócio](docs/api.md)
- [Relatório de homologação da Sprint 2 e da rodada integrada final](docs/homologacao-sprint-2.md)
- [Documento de escopo v5.2](docs/Mutua_Documento_Oficial_v5_2.docx) e [adendo v5.3](docs/Mutua_Extensao_v5_3_Etapa_117.md), como referências históricas.

**Estado da entrega.** A Sprint 2 foi homologada em `2d0c23b`. A rodada funcional integrada de 1º e 2 de dezembro de 2026 validou `bb71d76` em ambiente local. O [relatório de homologação](docs/homologacao-sprint-2.md#homologação-funcional-integrada) apresenta os fluxos, a comparação de dados e os limites dessa verificação. A entrega não inclui uma implantação pública comprovada.

**Entrega:** 14/12/2026. **Apresentação:** 17/12/2026.
