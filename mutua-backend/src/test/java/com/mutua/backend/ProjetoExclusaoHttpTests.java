package com.mutua.backend;

import com.mutua.backend.controller.ProjetoController;
import com.mutua.backend.model.Participacao;
import com.mutua.backend.model.Projeto;
import com.mutua.backend.model.Usuario;
import com.mutua.backend.repository.ContribuicaoRepository;
import com.mutua.backend.repository.OportunidadeRepository;
import com.mutua.backend.repository.ParticipacaoRepository;
import com.mutua.backend.repository.ProjetoRepository;
import com.mutua.backend.repository.TarefaRepository;
import com.mutua.backend.repository.UsuarioRepository;
import com.mutua.backend.service.ProjetoService;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.RETURNS_DEEP_STUBS;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ProjetoExclusaoHttpTests {
    private static final int ID_PROJETO = 101;
    private static final int ID_CRIADOR = 201;
    private static final int ID_PARTICIPACAO = 301;
    private static final String TAREFAS_DO_PROJETO =
            "SELECT EXISTS(SELECT 1 FROM TAREFA WHERE idPROJETO = ?)";
    private static final String VAGAS_DO_PROJETO =
            "SELECT EXISTS(SELECT 1 FROM VAGA_PROJETO WHERE idPROJETO = ?)";

    private final ProjetoRepository projetos = mock(ProjetoRepository.class);
    private final ParticipacaoRepository participacoes = mock(ParticipacaoRepository.class);
    private final ContribuicaoRepository contribuicoes = mock(ContribuicaoRepository.class);
    private final JdbcClient jdbc = mock(JdbcClient.class, RETURNS_DEEP_STUBS);
    private final Projeto projeto = new Projeto();
    private final Participacao vinculoCriador = new Participacao();

    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new ProjetoController(
            new ProjetoService(projetos, mock(UsuarioRepository.class), participacoes, contribuicoes,
                    new TarefaRepository(jdbc), new OportunidadeRepository(jdbc))))
            .build();

    @BeforeEach
    void prepararProjeto() {
        Usuario criador = new Usuario();
        ReflectionTestUtils.setField(criador, "id", ID_CRIADOR);
        projeto.setUsuario(criador);
        vinculoCriador.setUsuario(criador);
        ReflectionTestUtils.setField(vinculoCriador, "id", ID_PARTICIPACAO);
        when(projetos.buscarParaAlteracao(ID_PROJETO)).thenReturn(Optional.of(projeto));
        when(participacoes.findByProjeto_Id(ID_PROJETO)).thenReturn(List.of(vinculoCriador));
        simularExistencia(TAREFAS_DO_PROJETO, false);
        simularExistencia(VAGAS_DO_PROJETO, false);
    }

    @Test
    void projetoComTarefaRetorna409SemExcluirVinculos() throws Exception {
        simularExistencia(TAREFAS_DO_PROJETO, true);

        verificarExclusaoBloqueada();
    }

    @Test
    void projetoComVagaRetorna409ComConsultaQueIncluiVagasEncerradas() throws Exception {
        simularExistencia(VAGAS_DO_PROJETO, true);

        verificarExclusaoBloqueada();
    }

    @Test
    void projetoComOutroParticipanteContinuaProtegido() throws Exception {
        Usuario outroUsuario = new Usuario();
        ReflectionTestUtils.setField(outroUsuario, "id", ID_CRIADOR + 1);
        Participacao outroVinculo = new Participacao();
        outroVinculo.setUsuario(outroUsuario);
        when(participacoes.findByProjeto_Id(ID_PROJETO)).thenReturn(List.of(vinculoCriador, outroVinculo));

        verificarExclusaoBloqueada();
    }

    @Test
    void projetoComContribuicaoContinuaProtegido() throws Exception {
        when(contribuicoes.existsByParticipacao_Id(ID_PARTICIPACAO)).thenReturn(true);

        verificarExclusaoBloqueada();
    }

    @Test
    void projetoSemHistoricoRetorna204ERemoveVinculoDoCriadorAntesDoProjeto() throws Exception {
        mvc.perform(delete("/projetos/{id}", ID_PROJETO).param("idUsuario", String.valueOf(ID_CRIADOR)))
                .andExpect(status().isNoContent());

        var ordem = inOrder(projetos, participacoes);
        ordem.verify(projetos).buscarParaAlteracao(ID_PROJETO);
        ordem.verify(participacoes).deleteAll(List.of(vinculoCriador));
        ordem.verify(participacoes).flush();
        ordem.verify(projetos).delete(projeto);
    }

    private void simularExistencia(String consulta, boolean existe) {
        when(jdbc.sql(consulta).param(ID_PROJETO).query(Boolean.class).single()).thenReturn(existe);
    }

    private void verificarExclusaoBloqueada() throws Exception {
        mvc.perform(delete("/projetos/{id}", ID_PROJETO).param("idUsuario", String.valueOf(ID_CRIADOR)))
                .andExpect(status().isConflict());

        verify(projetos, never()).delete(any());
        verify(participacoes, never()).deleteAll(any());
        verify(participacoes, never()).flush();
    }
}
