package com.mutua.backend;

import com.mutua.backend.dto.*;
import com.mutua.backend.model.*;
import com.mutua.backend.repository.*;
import com.mutua.backend.service.*;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class RegrasBackendTests {
    private final ProjetoRepository projetos = mock(ProjetoRepository.class);
    private final ParticipacaoRepository participacoes = mock(ParticipacaoRepository.class);
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final ContribuicaoRepository contribuicoes = mock(ContribuicaoRepository.class);
    private final ValidacaoRepository validacoes = mock(ValidacaoRepository.class);
    private final EvidenciaRepository evidencias = mock(EvidenciaRepository.class);
    private final BloqueioProjeto bloqueio = new BloqueioProjeto(projetos, participacoes, contribuicoes, evidencias);
    private final EvidenciaService anexos = new EvidenciaService(evidencias, contribuicoes, bloqueio);
    private final ParticipacaoService equipe = new ParticipacaoService(
            participacoes, usuarios, projetos, contribuicoes, validacoes, bloqueio);
    private final ContribuicaoService entregas = new ContribuicaoService(
            contribuicoes, evidencias, bloqueio);
    private final ProjetoService projetoService = new ProjetoService(
            projetos, usuarios, participacoes, contribuicoes,
            mock(TarefaRepository.class), mock(OportunidadeRepository.class));
    private final ValidacaoService confirmacoes = new ValidacaoService(
            validacoes, contribuicoes, participacoes, usuarios, bloqueio);
    private final Projeto projeto = new Projeto();
    private final Participacao participante = new Participacao();
    private final Contribuicao contribuicao = new Contribuicao();
    private final Usuario criador = new Usuario();
    private final Usuario convidado = new Usuario();

    @BeforeEach
    void preparar() {
        ReflectionTestUtils.setField(criador, "id", 1);
        ReflectionTestUtils.setField(convidado, "id", 2);
        ReflectionTestUtils.setField(projeto, "id", 10);
        ReflectionTestUtils.setField(participante, "id", 20);
        ReflectionTestUtils.setField(contribuicao, "id", 30);
        projeto.setUsuario(criador);
        projeto.setStatus("EM_ANDAMENTO");
        participante.setProjeto(projeto);
        participante.setUsuario(convidado);
        participante.setStatus("PENDENTE");
        contribuicao.setParticipacao(participante);
        contribuicao.setSituacao("SUBMETIDA");
        contribuicao.setRevisao(2);
        when(participacoes.buscarIdProjeto(20)).thenReturn(Optional.of(10));
        when(contribuicoes.buscarIdProjeto(30)).thenReturn(Optional.of(10));
        when(contribuicoes.buscarAtivaParaAlteracao(30)).thenReturn(Optional.of(contribuicao));
        when(projetos.buscarParaAlteracao(10)).thenReturn(Optional.of(projeto));
        when(participacoes.buscarParaAlteracao(20)).thenReturn(Optional.of(participante));
        when(usuarios.findById(1)).thenReturn(Optional.of(criador));
        when(usuarios.findById(2)).thenReturn(Optional.of(convidado));
        when(projetos.save(any())).thenAnswer(invocacao -> invocacao.getArgument(0));
        when(participacoes.save(any())).thenAnswer(invocacao -> invocacao.getArgument(0));
        when(contribuicoes.save(any())).thenAnswer(invocacao -> invocacao.getArgument(0));
        when(validacoes.save(any())).thenAnswer(invocacao -> invocacao.getArgument(0));
    }

    @Test
    void conviteExigeCriadorEProjetoEmAndamento() {
        var dados = new ParticipacaoCadastroRequest(2, 10, "Equipe", null);
        falha(HttpStatus.FORBIDDEN, () -> equipe.cadastrar(dados, 2));
        projeto.setStatus("RASCUNHO");
        falha(HttpStatus.CONFLICT, () -> equipe.cadastrar(dados, 1));
        projeto.setStatus("CONCLUIDO");
        falha(HttpStatus.CONFLICT, () -> equipe.cadastrar(dados, 1));
        projeto.setStatus("EM_ANDAMENTO");
        assertEquals("PENDENTE", equipe.cadastrar(dados, 1).status());
        verify(participacoes).save(any());
    }

    @Test
    void somenteDestinatarioRespondeUmaUnicaVez() {
        var aceite = new ParticipacaoRespostaRequest(true);
        falha(HttpStatus.FORBIDDEN, () -> equipe.responderConvite(20, aceite, 1));
        assertEquals("ACEITA", equipe.responderConvite(20, aceite, 2).status());
        falha(HttpStatus.CONFLICT, () -> equipe.responderConvite(20, aceite, 2));
    }

    @Test
    void somenteCriadorEditaOuCancelaConviteSemHistorico() {
        var dados = new ParticipacaoAtualizacaoRequest("Design", null);
        falha(HttpStatus.FORBIDDEN, () -> equipe.atualizar(20, dados, 2));
        assertEquals("Design", equipe.atualizar(20, dados, 1).orElseThrow().papel());
        falha(HttpStatus.FORBIDDEN, () -> equipe.excluir(20, 2));
        assertTrue(equipe.excluir(20, 1));
        verify(participacoes).delete(participante);
    }

    @Test
    void remocaoPreservaContribuicoesEProtegeCriador() {
        when(contribuicoes.existsByParticipacao_Id(20)).thenReturn(true);
        assertTrue(equipe.excluir(20, 1));
        assertEquals("REMOVIDA", participante.getStatus());
        assertTrue(equipe.excluir(20, 1));
        participante.setUsuario(criador);
        falha(HttpStatus.CONFLICT, () -> equipe.excluir(20, 1));
        verify(participacoes, never()).delete(any());
    }

    @Test
    void remocaoPreservaRespostaMesmoSemContribuicao() {
        participante.setStatus("RECUSADA");
        participante.setDataResposta(LocalDateTime.now());
        assertTrue(equipe.excluir(20, 1));
        assertEquals("REMOVIDA", participante.getStatus());
        assertNotNull(participante.getDataResposta());
        verify(participacoes, never()).delete(any());
    }

    @Test
    void somenteTitularAceitoRegistraContribuicaoEmProjetoEmAndamento() {
        var dados = new ContribuicaoCadastroRequest(20, "Entrega", "Detalhes", null);
        falha(HttpStatus.FORBIDDEN, () -> entregas.cadastrar(dados, 1));
        falha(HttpStatus.CONFLICT, () -> entregas.cadastrar(dados, 2));
        participante.setStatus("ACEITA");
        projeto.setStatus("CONCLUIDO");
        falha(HttpStatus.CONFLICT, () -> entregas.cadastrar(dados, 2));
        projeto.setStatus("EM_ANDAMENTO");
        var resposta = entregas.cadastrar(dados, 2);
        assertEquals("RASCUNHO", resposta.situacao());
        assertEquals(1, resposta.revisao());
        verify(contribuicoes).save(any());
    }

    @Test
    void projetoAvancaSemSaltarOuReabrirEPermiteManterStatus() {
        projeto.setStatus("RASCUNHO");
        falha(HttpStatus.FORBIDDEN, () -> alterarProjeto("EM_ANDAMENTO", 2));
        falha(HttpStatus.CONFLICT, () -> alterarProjeto("CONCLUIDO", 1));
        alterarProjeto("RASCUNHO", 1);
        alterarProjeto("EM_ANDAMENTO", 1);
        falha(HttpStatus.CONFLICT, () -> alterarProjeto("RASCUNHO", 1));
        alterarProjeto("CONCLUIDO", 1);
        alterarProjeto("CONCLUIDO", 1);
        falha(HttpStatus.CONFLICT, () -> alterarProjeto("EM_ANDAMENTO", 1));
    }

    @Test
    void reconfirmaMesmaRevisaoRevogadaComMesmoIdAposEncerramento() {
        prepararValidadorAceito();
        projeto.setStatus("CONCLUIDO");
        var existente = validacao();
        when(validacoes.buscarParaAlteracao(40)).thenReturn(Optional.of(existente));
        when(validacoes.findByContribuicao_IdAndUsuario_IdAndRevisaoContribuicao(30, 1, 2))
                .thenReturn(Optional.of(existente));
        falha(HttpStatus.CONFLICT, () -> confirmacoes.cadastrar(new ValidacaoCadastroRequest(30, 1, 2)));
        falha(HttpStatus.FORBIDDEN, () -> confirmacoes.revogar(40, 2));
        assertNotNull(confirmacoes.revogar(40, 1).orElseThrow().revogadaEm());
        falha(HttpStatus.CONFLICT, () -> confirmacoes.revogar(40, 1));
        var reconfirmada = confirmacoes.cadastrar(new ValidacaoCadastroRequest(30, 1, 2));
        assertEquals(40, reconfirmada.id());
        assertEquals(2, reconfirmada.revisaoContribuicao());
        assertNull(reconfirmada.revogadaEm());
        verify(validacoes, times(2)).save(same(existente));
    }

    @Test
    void removidoPodeRevogarHistoricoMasNaoReconfirmar() {
        var validador = prepararValidadorAceito();
        var existente = validacao();
        when(validacoes.buscarParaAlteracao(40)).thenReturn(Optional.of(existente));
        validador.setStatus("REMOVIDA");
        assertNull(existente.getRevogadaEm());
        assertNotNull(confirmacoes.revogar(40, 1).orElseThrow().revogadaEm());
        falha(HttpStatus.CONFLICT, () -> confirmacoes.cadastrar(new ValidacaoCadastroRequest(30, 1, 2)));
    }

    @Test
    void confirmacaoNovaUsaRevisaoAtualERejeitaAutorOuRascunho() {
        prepararValidadorAceito();
        falha(HttpStatus.CONFLICT, () -> confirmacoes.cadastrar(new ValidacaoCadastroRequest(30, 2, 2)));
        contribuicao.setSituacao("RASCUNHO");
        falha(HttpStatus.CONFLICT, () -> confirmacoes.cadastrar(new ValidacaoCadastroRequest(30, 1, 2)));
        contribuicao.setSituacao("SUBMETIDA");
        assertEquals(2, confirmacoes.cadastrar(new ValidacaoCadastroRequest(30, 1, 2)).revisaoContribuicao());
        when(contribuicoes.findByIdAndExcluidaEmIsNull(30)).thenReturn(Optional.of(contribuicao));
        when(validacoes.countByContribuicao_IdAndRevisaoContribuicaoAndRevogadaEmIsNull(30, 2))
                .thenReturn(1L);
        assertEquals(1, confirmacoes.contarValidacoesAtivas(30));
    }

    @Test
    void revisaoDesatualizadaNaoConfirmaNemReativaRegistro() {
        prepararValidadorAceito();
        var anterior = validacao();
        anterior.setRevogadaEm(LocalDateTime.now());
        when(validacoes.findByContribuicao_IdAndUsuario_IdAndRevisaoContribuicao(30, 1, 2))
                .thenReturn(Optional.of(anterior));

        falha(HttpStatus.CONFLICT, () -> confirmacoes.cadastrar(new ValidacaoCadastroRequest(30, 1, 1)));
        assertNotNull(anterior.getRevogadaEm());
        verifyNoInteractions(validacoes);

        assertEquals(40, confirmacoes.cadastrar(new ValidacaoCadastroRequest(30, 1, 2)).id());
    }

    @Test
    void participacaoNaoAceitaNaoAlteraEvidenciasNemExcluiContribuicao() {
        var evidencia = new Evidencia();
        evidencia.setContribuicao(contribuicao);
        when(evidencias.buscarIdProjeto(50)).thenReturn(Optional.of(10));
        when(evidencias.findByIdAndExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull(50))
                .thenReturn(Optional.of(evidencia));
        var cadastro = new EvidenciaCadastroRequest(30, "LINK", "Material", "https://example.com", null);
        var edicao = new EvidenciaAtualizacaoRequest("LINK", "Material", "https://example.com", null);

        for (String status : new String[] {"REMOVIDA", "PENDENTE", "RECUSADA"}) {
            participante.setStatus(status);
            falha(HttpStatus.CONFLICT, () -> anexos.cadastrar(cadastro, 2));
            falha(HttpStatus.CONFLICT, () -> anexos.atualizar(50, edicao, 2));
            falha(HttpStatus.CONFLICT, () -> anexos.excluir(50, 2));
            falha(HttpStatus.CONFLICT, () -> entregas.excluir(30, 2));
        }

        assertEquals(2, contribuicao.getRevisao());
        assertNull(contribuicao.getExcluidaEm());
        assertNull(evidencia.getExcluidaEm());
        verify(contribuicoes, never()).save(any());
        verify(evidencias, never()).save(any());
        verifyNoInteractions(validacoes);
    }

    private void alterarProjeto(String status, Integer solicitante) {
        projetoService.atualizar(10, new ProjetoAtualizacaoRequest(
                "Projeto", "Descrição", null, "ACADEMICO", status, null, null), solicitante).orElseThrow();
    }

    private Participacao prepararValidadorAceito() {
        var validador = new Participacao();
        validador.setUsuario(criador);
        validador.setProjeto(projeto);
        validador.setStatus("ACEITA");
        when(participacoes.findByProjeto_IdAndUsuario_Id(10, 1)).thenReturn(Optional.of(validador));
        return validador;
    }

    private Validacao validacao() {
        var existente = new Validacao();
        ReflectionTestUtils.setField(existente, "id", 40);
        existente.setContribuicao(contribuicao);
        existente.setUsuario(criador);
        existente.setRevisaoContribuicao(2);
        existente.setDataValidacao(LocalDateTime.now().minusDays(1));
        return existente;
    }

    private void falha(HttpStatus status, Runnable operacao) {
        assertEquals(status, assertThrows(ResponseStatusException.class, operacao::run).getStatusCode());
    }
}
