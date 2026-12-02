package com.mutua.backend;

import com.mutua.backend.dto.ContribuicaoAtualizacaoRequest;
import com.mutua.backend.dto.ContribuicaoCadastroRequest;
import com.mutua.backend.dto.EvidenciaAtualizacaoRequest;
import com.mutua.backend.dto.EvidenciaCadastroRequest;
import com.mutua.backend.dto.Oportunidades.Inscricao;
import com.mutua.backend.dto.Oportunidades.Modalidade;
import com.mutua.backend.dto.Oportunidades.Publicacao;
import com.mutua.backend.dto.Oportunidades.Situacao;
import com.mutua.backend.dto.ParticipacaoCadastroRequest;
import com.mutua.backend.dto.ParticipacaoResponse;
import com.mutua.backend.dto.ProjetoAtualizacaoRequest;
import com.mutua.backend.service.ContribuicaoService;
import com.mutua.backend.service.EvidenciaService;
import com.mutua.backend.service.OportunidadeService;
import com.mutua.backend.service.ParticipacaoService;
import com.mutua.backend.service.ProjetoService;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Set;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.api.parallel.Execution;
import org.junit.jupiter.api.parallel.ExecutionMode;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.*;

@EnabledIfEnvironmentVariable(named = BancoMySqlDescartavel.ATIVACAO, matches = "1")
@Execution(ExecutionMode.SAME_THREAD)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "spring.sql.init.mode=never",
        "spring.jpa.hibernate.ddl-auto=validate",
        "spring.jpa.show-sql=false",
        "server.address=127.0.0.1"
})
class EscritasProjetoMySqlTests {
    private static class Configuracao {
        private static final BancoMySqlDescartavel BANCO = BancoMySqlDescartavel.carregar(System::getenv);
    }

    @DynamicPropertySource
    static void configurarBanco(DynamicPropertyRegistry registro) {
        Configuracao.BANCO.configurar(registro);
    }


    @Autowired private JdbcTemplate jdbc;
    @Autowired private ObjectMapper json;
    @Autowired private PlatformTransactionManager transacoes;
    @Autowired private ContribuicaoService contribuicoes;
    @Autowired private EvidenciaService evidencias;
    @Autowired private ParticipacaoService participacoes;
    @Autowired private ProjetoService projetos;
    @Autowired private OportunidadeService oportunidades;
    @LocalServerPort private int porta;

    @BeforeEach
    void prepararBancoDescartavel() {
        new TransactionTemplate(transacoes).executeWithoutResult(status -> {
            Configuracao.BANCO.verificarSessao(jdbc);
            jdbc.update("DELETE FROM VALIDACAO");
            jdbc.update("DELETE FROM EVIDENCIA");
            jdbc.update("DELETE FROM CONTRIBUICAO");
            jdbc.update("DELETE FROM PARTICIPACAO");
            jdbc.update("DELETE FROM PROJETO");
            jdbc.update("DELETE FROM USUARIO");
            jdbc.update("INSERT INTO USUARIO(id, nome, email) VALUES (1, 'Criador', 'criador@example.test'), (2, 'Autor', 'autor@example.test')");
            jdbc.update("INSERT INTO PROJETO(id, idUSUARIO, titulo, descricao, contexto, status) VALUES (10, 1, 'Projeto', 'Descrição', 'ACADEMICO', 'EM_ANDAMENTO')");
            jdbc.update("INSERT INTO PARTICIPACAO(id, idUSUARIO, idPROJETO, status, dataConvite) VALUES (20, 2, 10, 'ACEITA', NOW()), (21, 1, 10, 'ACEITA', NOW())");
            jdbc.update("INSERT INTO CONTRIBUICAO(id, idPARTICIPACAO, titulo, descricao, situacao, revisao, dataCriacao, dataAtualizacao) VALUES (30, 20, 'Entrega', 'Detalhes', 'SUBMETIDA', 1, NOW(), NOW())");
            jdbc.update("INSERT INTO EVIDENCIA(id, idCONTRIBUICAO, tipo, titulo, url) VALUES (40, 30, 'LINK', 'Material', 'https://example.test')");
        });
    }

    @Test
    void edicaoDeContribuicaoEEvidenciaIncrementamSemPerderRevisao() throws Exception {
        var resultado = emConcorrencia(
                () -> contribuicoes.atualizar(30, new ContribuicaoAtualizacaoRequest("Novo título", "Detalhes", null), 2).orElseThrow(),
                () -> evidencias.atualizar(40, new EvidenciaAtualizacaoRequest("DOCUMENTO", "Novo material", "https://example.test/novo", null), 2).orElseThrow());
        assertEquals("Novo material", resultado.titulo());
        var atual = contribuicoes.buscarPorId(30).orElseThrow();
        assertEquals(3, atual.revisao());
        assertEquals("Novo título", atual.titulo());
    }

    @Test
    void encerramentoBloqueiaEscritasQueAguardavamEPermiteConfirmarDepois() throws Exception {
        var rejeitada = emConcorrencia(() -> projetos.atualizar(10, new ProjetoAtualizacaoRequest(
                "Projeto", "Descrição", null, "ACADEMICO", "CONCLUIDO", null, null), 1).orElseThrow(),
                () -> assertThrows(ResponseStatusException.class,
                        () -> contribuicoes.cadastrar(new ContribuicaoCadastroRequest(20, "Outra", null, null), 2)));
        assertEquals(HttpStatus.CONFLICT, rejeitada.getStatusCode());
        assertEquals(HttpStatus.CONFLICT, assertThrows(ResponseStatusException.class,
                () -> evidencias.excluir(40, 2)).getStatusCode());
        assertTrue(evidencias.buscarPorId(40).isPresent());
        assertEquals(201, confirmar(1));
    }

    @Test
    void confirmacaoHttpAguardaEdicaoERejeitaRevisaoAntiga() throws Exception {
        assertEquals(400, confirmar(null));
        var status = emConcorrencia(
                () -> evidencias.cadastrar(new EvidenciaCadastroRequest(
                        30, "DOCUMENTO", "Nova", "https://example.test/nova", null), 2),
                () -> confirmar(1));
        assertEquals(409, status);
        assertEquals(0, jdbc.queryForObject("SELECT COUNT(*) FROM VALIDACAO", Integer.class));
        assertEquals(201, confirmar(2));
        assertEquals(2, jdbc.queryForObject("SELECT revisaoContribuicao FROM VALIDACAO", Integer.class));
    }

    @Test
    void remocaoBloqueiaEscritasEConservaHistorico() throws Exception {
        assertEquals(201, confirmar(1));
        var rejeitada = emConcorrencia(() -> assertTrue(participacoes.excluir(20, 1)),
                () -> assertThrows(ResponseStatusException.class, () -> evidencias.excluir(40, 2)));
        assertEquals(HttpStatus.CONFLICT, rejeitada.getStatusCode());
        assertEquals(HttpStatus.CONFLICT, assertThrows(ResponseStatusException.class,
                () -> contribuicoes.excluir(30, 2)).getStatusCode());
        assertEquals(1, contribuicoes.buscarPorId(30).orElseThrow().revisao());
        assertTrue(evidencias.buscarPorId(40).isPresent());
        assertEquals(1, jdbc.queryForObject("SELECT COUNT(*) FROM VALIDACAO WHERE revogadaEm IS NULL", Integer.class));
    }

    @Test
    void cartaoExigeParticipacaoAceitaEProjetoVisivel() throws Exception {
        try (var cliente = HttpClient.newHttpClient()) {
            assertEquals(200, statusCartao(cliente, 20));
            jdbc.update("UPDATE PROJETO SET status = 'CONCLUIDO' WHERE id = 10");
            assertEquals(200, statusCartao(cliente, 20));
            jdbc.update("UPDATE PARTICIPACAO SET status = 'RECUSADA' WHERE id = 20");
            assertEquals(404, statusCartao(cliente, 20));
            jdbc.update("UPDATE PROJETO SET status = 'RASCUNHO' WHERE id = 10");
            assertEquals(404, statusCartao(cliente, 21));
        }
    }

    @Test
    void catalogoRejeitaEscritasInvalidasSemAlterarRegistroOuRevisao() throws Exception {
        try (var cliente = HttpClient.newHttpClient()) {
            for (String metodo : List.of("POST", "PUT")) {
                String caminho = metodo.equals("POST") ? "/evidencias" : "/evidencias/40";
                var requisicao = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + porta + caminho + "?idUsuario=2"))
                        .header("Content-Type", "application/json")
                        .timeout(Duration.ofSeconds(15))
                        .method(metodo, HttpRequest.BodyPublishers.ofString("""
                                {"idContribuicao":30,"tipo":"LINK","titulo":"Outra","url":"https://example.test"}
                                """))
                        .build();
                var resposta = cliente.send(requisicao, HttpResponse.BodyHandlers.ofString());
                assertEquals(400, resposta.statusCode());
                assertTrue(resposta.body().contains("DOCUMENTO"));
            }
        }
        assertEquals(1, jdbc.queryForObject("SELECT COUNT(*) FROM EVIDENCIA", Integer.class));
        assertEquals("Material", evidencias.buscarPorId(40).orElseThrow().titulo());
        assertEquals("LINK", evidencias.buscarPorId(40).orElseThrow().tipo());
        assertEquals(1, contribuicoes.buscarPorId(30).orElseThrow().revisao());
    }

    @Test
    void ultimaEvidenciaAtivaSubmetidaRetorna409EPreservaConfirmacao() throws Exception {
        jdbc.update("INSERT INTO EVIDENCIA(id, idCONTRIBUICAO, tipo, titulo, url, excluidaEm) "
                + "VALUES (41, 30, 'DOCUMENTO', 'Material antigo', 'https://example.test/antigo', NOW())");
        var antes = contribuicoes.buscarPorId(30).orElseThrow();
        assertEquals(201, confirmar(1));

        assertEquals(409, excluirEvidencia(40));

        assertTrue(evidencias.buscarPorId(40).isPresent());
        assertEquals(antes, contribuicoes.buscarPorId(30).orElseThrow());
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM VALIDACAO WHERE revisaoContribuicao = 1 AND revogadaEm IS NULL",
                Integer.class));
    }

    @Test
    void ultimaEvidenciaEmRascunhoPodeSerExcluidaSemMudarRevisao() throws Exception {
        jdbc.update("UPDATE CONTRIBUICAO SET situacao = 'RASCUNHO' WHERE id = 30");
        var antes = contribuicoes.buscarPorId(30).orElseThrow();

        assertEquals(204, excluirEvidencia(40));

        assertTrue(evidencias.buscarPorId(40).isEmpty());
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM EVIDENCIA WHERE id = 40 AND excluidaEm IS NOT NULL", Integer.class));
        assertEquals(antes, contribuicoes.buscarPorId(30).orElseThrow());
    }

    @Test
    void exclusoesConcorrentesEmContribuicaoSubmetidaPreservamUmaEvidencia() throws Exception {
        jdbc.update("INSERT INTO EVIDENCIA(id, idCONTRIBUICAO, tipo, titulo, url) "
                + "VALUES (41, 30, 'DOCUMENTO', 'Segundo material', 'https://example.test/segundo')");

        var status = emConcorrencia(
                () -> assertTrue(evidencias.excluir(40, 2)),
                () -> excluirEvidencia(41));

        assertEquals(409, status);
        assertTrue(evidencias.buscarPorId(40).isEmpty());
        assertTrue(evidencias.buscarPorId(41).isPresent());
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM EVIDENCIA WHERE idCONTRIBUICAO = 30 AND excluidaEm IS NULL", Integer.class));
        assertEquals(2, contribuicoes.buscarPorId(30).orElseThrow().revisao());
    }

    @ParameterizedTest
    @ValueSource(booleans = {true, false})
    void convitePendentePodeSerRespondidoEmProjetoAtivo(boolean aceitar) throws Exception {
        var convite = prepararConvite();

        assertEquals(200, responder("/participacoes/" + convite.id() + "/resposta?idSolicitante=3", aceitar));

        var respondido = participacoes.buscarPorId(convite.id()).orElseThrow();
        assertEquals(aceitar ? "ACEITA" : "RECUSADA", respondido.status());
        assertEquals(convite.dataConvite(), respondido.dataConvite());
        assertNotNull(respondido.dataResposta());
    }

    @ParameterizedTest
    @ValueSource(booleans = {true, false})
    void conclusaoConcorrenteBloqueiaRespostaEPreservaConvite(boolean aceitar) throws Exception {
        var convite = prepararConvite();

        var status = emConcorrencia(
                () -> projetos.atualizar(10, new ProjetoAtualizacaoRequest(
                        "Projeto", "Descrição", null, "ACADEMICO", "CONCLUIDO", null, null), 1).orElseThrow(),
                () -> responder("/participacoes/" + convite.id() + "/resposta?idSolicitante=3", aceitar));

        assertEquals(409, status);
        assertEquals("PENDENTE", convite.status());
        assertNull(convite.dataResposta());
        assertEquals(convite, participacoes.buscarPorId(convite.id()).orElseThrow());
        assertEquals(3, jdbc.queryForObject(
                "SELECT COUNT(*) FROM PARTICIPACAO WHERE idPROJETO = 10", Integer.class));
    }

    @ParameterizedTest
    @ValueSource(booleans = {true, false})
    void aceiteDeCandidaturaMantemRegraDeDisponibilidade(boolean projetoAtivo) throws Exception {
        cadastrarTerceiroUsuario();
        var vaga = oportunidades.publicar(10, 1, new Publicacao(
                "Colaboração", "Descrição", "Java", "Tecnologia", 1, Modalidade.REMOTA, "Condições", false));
        var candidatura = oportunidades.candidatar(vaga.id(), 3, new Inscricao("Quero colaborar"));
        if (!projetoAtivo) {
            projetos.atualizar(10, new ProjetoAtualizacaoRequest(
                    "Projeto", "Descrição", null, "ACADEMICO", "CONCLUIDO", null, null), 1).orElseThrow();
        }

        var caminho = "/oportunidades/" + vaga.id() + "/candidaturas/" + candidatura.id()
                + "/decisao?idSolicitante=1";
        assertEquals(projetoAtivo ? 204 : 409, responder(caminho, true));

        assertEquals(projetoAtivo ? Situacao.ACEITA : Situacao.PENDENTE,
                oportunidades.recebidas(vaga.id(), 1).getFirst().situacao());
        var vinculos = jdbc.queryForList(
                "SELECT status FROM PARTICIPACAO WHERE idPROJETO = 10 AND idUSUARIO = 3", String.class);
        assertEquals(projetoAtivo ? List.of("ACEITA") : List.of(), vinculos);
    }

    @Test
    void consultasPublicasEOsDoSolicitanteRespeitamVisibilidade() throws Exception {
        jdbc.update("""
                INSERT INTO PROJETO(id, idUSUARIO, titulo, descricao, contexto, status) VALUES
                (11, 1, 'Rascunho do criador', 'Descrição', 'ACADEMICO', 'RASCUNHO'),
                (12, 2, 'Projeto concluído', 'Descrição', 'ACADEMICO', 'CONCLUIDO'),
                (13, 2, 'Rascunho do colaborador', 'Descrição', 'ACADEMICO', 'RASCUNHO')
                """);

        try (var cliente = HttpClient.newHttpClient()) {
            assertEquals(Set.of(10, 12), listarIdsDeProjetos(cliente, ""));
            assertEquals(Set.of(10, 11, 12), listarIdsDeProjetos(cliente, "?idSolicitante=1"));
            assertEquals(Set.of(10, 12, 13), listarIdsDeProjetos(cliente, "?idSolicitante=2"));

            assertEquals(200, consultarProjeto(cliente, 10, "").statusCode());
            assertEquals(200, consultarProjeto(cliente, 12, "").statusCode());
            assertEquals(404, consultarProjeto(cliente, 11, "").statusCode());
            assertEquals(404, consultarProjeto(cliente, 11, "?idSolicitante=2").statusCode());
            assertEquals(404, consultarProjeto(cliente, 13, "?idSolicitante=1").statusCode());
            assertEquals(200, consultarProjeto(cliente, 11, "?idSolicitante=1").statusCode());
            assertEquals(200, consultarProjeto(cliente, 13, "?idSolicitante=2").statusCode());
        }
    }

    @Test
    void criadorCriaEditaEPublicaRascunhoSemExporConteudoAntes() throws Exception {
        try (var cliente = HttpClient.newHttpClient()) {
            var criacao = chamadaProjeto(cliente, "POST", "/projetos", """
                    {"idUsuario":1,"titulo":"Rascunho de teste","descricao":"Descrição inicial",
                     "contexto":"ACADEMICO","status":"RASCUNHO"}
                    """);
            assertEquals(201, criacao.statusCode());
            int id = json.readTree(criacao.body()).get("id").asInt();
            assertEquals(1, jdbc.queryForObject(
                    "SELECT COUNT(*) FROM PARTICIPACAO WHERE idPROJETO = ? AND idUSUARIO = 1 AND status = 'ACEITA'",
                    Integer.class, id));
            assertEquals(404, consultarProjeto(cliente, id, "").statusCode());

            var editado = chamadaProjeto(cliente, "PUT", "/projetos/" + id + "?idUsuario=1", """
                    {"titulo":"Projeto editado","descricao":"Descrição editada","contexto":"ACADEMICO","status":"RASCUNHO"}
                    """);
            assertEquals(200, editado.statusCode());
            var detalheCriador = consultarProjeto(cliente, id, "?idSolicitante=1");
            assertEquals(200, detalheCriador.statusCode());
            assertEquals("Projeto editado", json.readTree(detalheCriador.body()).get("titulo").asText());
            assertFalse(listarIdsDeProjetos(cliente, "").contains(id));

            var publicado = chamadaProjeto(cliente, "PUT", "/projetos/" + id + "?idUsuario=1", """
                    {"titulo":"Projeto editado","descricao":"Descrição editada","contexto":"ACADEMICO","status":"EM_ANDAMENTO"}
                    """);
            assertEquals(200, publicado.statusCode());
            assertTrue(listarIdsDeProjetos(cliente, "").contains(id));
            var detalhePublico = consultarProjeto(cliente, id, "");
            assertEquals(200, detalhePublico.statusCode());
            assertEquals("Projeto editado", json.readTree(detalhePublico.body()).get("titulo").asText());
        }
    }

    private Set<Integer> listarIdsDeProjetos(HttpClient cliente, String consulta) throws Exception {
        var resposta = chamadaProjeto(cliente, "GET", "/projetos" + consulta, null);
        assertEquals(200, resposta.statusCode());
        return json.readTree(resposta.body()).findValues("id").stream().map(item -> item.asInt())
                .collect(Collectors.toSet());
    }

    private HttpResponse<String> consultarProjeto(HttpClient cliente, int id, String consulta) throws Exception {
        return chamadaProjeto(cliente, "GET", "/projetos/" + id + consulta, null);
    }

    private HttpResponse<String> chamadaProjeto(HttpClient cliente, String metodo, String caminho, String corpo)
            throws Exception {
        var requisicao = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + porta + caminho))
                .timeout(Duration.ofSeconds(15));
        if (corpo == null) {
            requisicao.GET();
        } else {
            requisicao.header("Content-Type", "application/json")
                    .method(metodo, HttpRequest.BodyPublishers.ofString(corpo));
        }
        return cliente.send(requisicao.build(), HttpResponse.BodyHandlers.ofString());
    }

    private ParticipacaoResponse prepararConvite() {
        cadastrarTerceiroUsuario();
        var convite = participacoes.cadastrar(new ParticipacaoCadastroRequest(3, 10, "Colaboração", null), 1);
        return participacoes.buscarPorId(convite.id()).orElseThrow();
    }

    private void cadastrarTerceiroUsuario() {
        jdbc.update("INSERT INTO USUARIO(id, nome, email) VALUES (3, 'Colaborador', 'colaborador@example.test')");
    }

    private int responder(String caminho, boolean aceitar) throws Exception {
        var requisicao = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + porta + caminho))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(15))
                .method("PATCH", HttpRequest.BodyPublishers.ofString("{\"aceitar\":" + aceitar + "}"))
                .build();
        try (var cliente = HttpClient.newHttpClient()) {
            return cliente.send(requisicao, HttpResponse.BodyHandlers.discarding()).statusCode();
        }
    }

    private int excluirEvidencia(int id) throws Exception {
        var requisicao = HttpRequest.newBuilder(
                        URI.create("http://127.0.0.1:" + porta + "/evidencias/" + id + "?idUsuario=2"))
                .timeout(Duration.ofSeconds(15))
                .DELETE()
                .build();
        try (var cliente = HttpClient.newHttpClient()) {
            return cliente.send(requisicao, HttpResponse.BodyHandlers.discarding()).statusCode();
        }
    }

    private int statusCartao(HttpClient cliente, int id) throws Exception {
        var requisicao = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + porta + "/participacoes/" + id + "/experience-card"))
                .timeout(Duration.ofSeconds(15))
                .build();
        return cliente.send(requisicao, HttpResponse.BodyHandlers.discarding()).statusCode();
    }

    private int confirmar(Integer revisao) throws Exception {
        String campoRevisao = revisao == null ? "" : ",\"revisaoEsperada\":" + revisao;
        var requisicao = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + porta + "/validacoes"))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(15))
                .POST(HttpRequest.BodyPublishers.ofString("{\"idContribuicao\":30,\"idUsuario\":1" + campoRevisao + "}"))
                .build();
        try (HttpClient cliente = HttpClient.newHttpClient()) {
            return cliente.send(requisicao, HttpResponse.BodyHandlers.discarding()).statusCode();
        }
    }

    private <T> T emConcorrencia(Runnable primeira, Callable<T> segunda) throws Exception {
        var transacao = new TransactionTemplate(transacoes);
        transacao.setIsolationLevel(TransactionDefinition.ISOLATION_READ_COMMITTED);
        var primeiraExecutada = new CountDownLatch(1);
        var liberarCommit = new CountDownLatch(1);
        try (ExecutorService executor = Executors.newFixedThreadPool(2)) {
            Future<?> primeiro = executor.submit(() -> transacao.executeWithoutResult(status -> {
                primeira.run();
                primeiraExecutada.countDown();
                try {
                    if (!liberarCommit.await(15, TimeUnit.SECONDS)) {
                        throw new IllegalStateException("Commit não liberado");
                    }
                } catch (InterruptedException erro) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException(erro);
                }
            }));
            Future<T> segundo;
            try {
                if (!primeiraExecutada.await(5, TimeUnit.SECONDS)) {
                    if (primeiro.isDone()) primeiro.get();
                    fail("A primeira operação não concluiu");
                }
                segundo = executor.submit(segunda);
                aguardarBloqueioDoProjeto(segundo);
            } finally {
                liberarCommit.countDown();
            }
            primeiro.get(10, TimeUnit.SECONDS);
            return segundo.get(10, TimeUnit.SECONDS);
        }
    }

    private void aguardarBloqueioDoProjeto(Future<?> operacao) throws InterruptedException {
        long limite = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (System.nanoTime() < limite && !operacao.isDone()) {
            Integer esperas = jdbc.queryForObject("""
                    SELECT COUNT(*) FROM performance_schema.data_lock_waits espera
                    JOIN performance_schema.data_locks bloqueio
                      ON bloqueio.ENGINE_LOCK_ID = espera.REQUESTING_ENGINE_LOCK_ID
                    WHERE bloqueio.OBJECT_SCHEMA = ?
                      AND LOWER(bloqueio.OBJECT_NAME) = 'projeto'
                    """, Integer.class, Configuracao.BANCO.schema());
            if (esperas != null && esperas > 0) return;
            Thread.sleep(20);
        }
        fail("A segunda operação não aguardou o bloqueio de projeto no MySQL");
    }
}
