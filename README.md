# Mútua
### Conecte talentos. Crie oportunidades.

**Projeto Final | Transforma Futuros**

## Sobre o projeto

O **Mútua** é uma plataforma voltada à documentação de experiências práticas desenvolvidas em projetos colaborativos.

A proposta é permitir que pessoas em início ou transição de carreira registrem seus projetos, contribuições individuais e evidências do trabalho realizado, construindo um histórico profissional mais organizado, transparente e contextualizado.

**Nosso propósito é simples: não apenas mostrar em quais projetos uma pessoa participou, mas mostrar o que ela fez neles.**

## O problema

Pessoas em início ou transição de carreira frequentemente desenvolvem experiências em projetos acadêmicos, bootcamps, hackathons e iniciativas independentes.

Entretanto, participar de um projeto não significa conseguir demonstrar claramente quais foram suas responsabilidades e entregas individuais.

Essas informações podem ficar dispersas entre repositórios, documentos, apresentações e outras ferramentas, dificultando a comunicação da experiência adquirida.

## Nossa solução

O Mútua permitirá:

- Cadastrar usuários e seus perfis profissionais.
- Criar e gerenciar projetos colaborativos.
- Organizar participantes e seus papéis.
- Registrar contribuições individuais.
- Associar evidências por meio de links.
- Confirmar contribuições entre integrantes da equipe.
- Apresentar experiências por meio de um **Experience Card**.

### Validação e controle de revisões

Um dos principais mecanismos do Mútua será a validação de contribuições pelos integrantes do projeto.

Os participantes poderão confirmar contribuições realizadas por outros membros da equipe, respeitando regras que impedem a autovalidação.

O sistema também terá controle de revisões: **quando uma contribuição validada for alterada, as confirmações anteriores deixarão de ser consideradas válidas para a nova versão**.

Esse mecanismo busca preservar a transparência das informações apresentadas.

As validações representam confirmações entre participantes, não certificações profissionais ou comprovações independentes de competência.

### Experience Card

O **Experience Card** reunirá as principais informações de uma experiência:

- Projeto e contexto.
- Participante e papel desempenhado.
- Contribuições realizadas.
- Tecnologias utilizadas.
- Evidências associadas.
- Confirmações recebidas da equipe.

Inicialmente, será uma página de visualização dentro da aplicação. O compartilhamento público ficará para versões futuras.

**Todas essas funcionalidades fazem parte do MVP planejado e ainda estão em desenvolvimento.**

## Tecnologias utilizadas

### Backend
- Java
- Spring Boot
- Spring Data JPA
- Maven
- API REST

### Frontend
- React
- JavaScript
- Vite
- HTML e CSS

### Banco de dados
- MySQL

### Ferramentas de desenvolvimento
- VS Code
- Git e GitHub
- Postman
- brModeloWeb

## Estrutura do projeto

O repositório está organizado da seguinte forma:

- **database/** — scripts SQL e verificações do banco de dados.
- **docs/** — documentação técnica e escopo oficial.
- **mutua-backend/** — aplicação Java com Spring Boot.
- **mutua-frontend/** — aplicação React, ainda a desenvolver.

## Funcionalidades do MVP

O projeto prevê cinco CRUDs principais:

| Módulo | Responsabilidade |
|---|---|
| Usuário | Gerenciar perfis profissionais |
| Projeto | Gerenciar projetos colaborativos |
| Participação | Relacionar usuários e projetos |
| Contribuição | Documentar entregas individuais |
| Evidência | Associar materiais que demonstram as contribuições |

Além dos CRUDs, serão implementadas regras específicas de participação, validação e controle de revisões.

O **Experience Card** será a principal visualização do produto.

## Status do desenvolvimento

### Concluído

- [x] Definição do problema e da solução.
- [x] Documentação oficial do escopo v5.2.
- [x] Modelagem conceitual e lógica do banco de dados.
- [x] Criação e testes iniciais do banco MySQL.
- [x] Estrutura inicial do projeto Spring Boot.
- [x] Configuração das dependências principais.
- [x] Inicialização do backend e conexão com MySQL.
- [x] Inicialização do Git e publicação do repositório no GitHub.

### Pendente / Em desenvolvimento

- [ ] CRUD de Usuário.
- [ ] CRUD de Projeto.
- [ ] CRUD de Participação.
- [ ] CRUD de Contribuição.
- [ ] CRUD de Evidência.
- [ ] Implementação das regras de validação.
- [ ] Controle de revisões das contribuições.
- [ ] Desenvolvimento da interface React.
- [ ] Integração completa entre frontend e backend.
- [ ] Experience Card.
- [ ] Testes de integração e validação do fluxo completo.
- [ ] Documentação final e preparação da apresentação.

## Objetivos de Desenvolvimento Sustentável

O Mútua está relacionado aos Objetivos de Desenvolvimento Sustentável da ONU.

**ODS 8 — Trabalho Decente e Crescimento Econômico (principal)**

Busca apoiar a documentação e a apresentação de experiências práticas relevantes para o desenvolvimento profissional e a entrada no mercado de trabalho.

**ODS 10 — Redução das Desigualdades (complementar)**

Explora formas adicionais de demonstrar experiências profissionais para pessoas que ainda possuem pouco histórico formal de trabalho.

O projeto não promete gerar empregos nem comprovar competências profissionais.

## Limitações do MVP

A primeira versão será um protótipo acadêmico, desenvolvido com foco no funcionamento das regras de negócio e na integração das tecnologias.

Entre suas limitações estão:

- O seletor de identidades de demonstração usa um ID informado pelo cliente e não comprova quem opera o perfil. Use apenas dados fictícios nesse ambiente.
- Projetos em rascunho ficam fora das consultas públicas. Com a identidade de demonstração selecionada, a API inclui rascunhos cujo criador corresponde ao `idSolicitante` enviado pelo cliente.
- As respostas públicas de usuários omitem o e-mail. Em **Meu perfil**, o campo **Novo e-mail (opcional)** começa vazio. Deixá-lo em branco preserva o e-mail cadastrado.
- Confirmações entre participantes sem certificação independente.
- Evidências cadastradas por links, sem upload de arquivos.
- Experience Card inicialmente disponível apenas dentro da aplicação.
- Ausência de integração automática com GitHub ou LinkedIn.
- Ausência de chat, marketplace, matching e funcionalidades de recrutamento.

Esses recursos poderão ser considerados em evoluções futuras.

## Documentação

O detalhamento completo do projeto está disponível no documento oficial **Mútua — Versão 5.2**, armazenado na pasta `docs/`.

O documento contém a definição do problema, requisitos funcionais, entidades, CRUDs, relacionamentos, regras de negócio, arquitetura, testes e planejamento de desenvolvimento.

## Como executar o projeto

As instruções completas para configurar e executar o backend, o banco de dados e o frontend serão adicionadas conforme a implementação avançar.

## Autoria

**Desenvolvimento:** Emily Lopes  
**Programa:** Transforma Futuros  
**Projeto:** Mútua  
**Status:** Em desenvolvimento