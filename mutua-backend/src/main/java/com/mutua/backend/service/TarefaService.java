package com.mutua.backend.service;

import com.mutua.backend.dto.TarefaRequests.Dados;
import com.mutua.backend.model.Participacao;
import com.mutua.backend.model.Projeto;
import com.mutua.backend.model.Tarefa;
import com.mutua.backend.model.Tarefa.Estado;
import com.mutua.backend.repository.ContribuicaoRepository;
import com.mutua.backend.repository.ParticipacaoRepository;
import com.mutua.backend.repository.ProjetoRepository;
import com.mutua.backend.repository.TarefaRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(isolation = Isolation.READ_COMMITTED)
public class TarefaService {
    private final ProjetoRepository projetos;
    private final ParticipacaoRepository participacoes;
    private final ContribuicaoRepository contribuicoes;
    private final TarefaRepository tarefas;

    public TarefaService(ProjetoRepository projetos, ParticipacaoRepository participacoes,
                         ContribuicaoRepository contribuicoes, TarefaRepository tarefas) {
        this.projetos = projetos;
        this.participacoes = participacoes;
        this.contribuicoes = contribuicoes;
        this.tarefas = tarefas;
    }

    @Transactional(readOnly = true)
    public List<Tarefa> listar(int projeto, int solicitante) {
        var item = projetos.findById(projeto).orElseThrow(() -> indisponivel("Projeto"));
        if (!criador(item, solicitante)) exigirIntegrante(projeto, solicitante);
        return tarefas.listar(projeto);
    }

    public Tarefa criar(int projeto, int solicitante, Dados dados) {
        exigirCriador(bloquear(projeto), solicitante);
        validarResponsavel(projeto, dados.idResponsavel());
        return buscar(projeto, tarefas.criar(projeto, dados));
    }

    public Tarefa editar(int projeto, int id, int solicitante, Dados dados) {
        exigirCriador(bloquear(projeto), solicitante);
        buscar(projeto, id);
        validarResponsavel(projeto, dados.idResponsavel());
        tarefas.editar(projeto, id, dados);
        return buscar(projeto, id);
    }

    public void excluir(int projeto, int id, int solicitante) {
        exigirCriador(bloquear(projeto), solicitante);
        buscar(projeto, id);
        tarefas.excluir(projeto, id);
    }

    public Tarefa alterarEstado(int projeto, int id, int solicitante, Estado estado) {
        var item = bloquear(projeto);
        var ator = criador(item, solicitante) ? null : exigirIntegrante(projeto, solicitante);
        exigirEmAndamento(item);
        var tarefa = buscar(projeto, id);
        if (ator != null) exigirResponsavel(ator, tarefa);
        tarefas.atualizarEstado(projeto, id, estado);
        return buscar(projeto, id);
    }

    public Tarefa vincular(int projeto, int id, int solicitante, Integer idContribuicao) {
        var item = bloquear(projeto);
        var ator = criador(item, solicitante) ? null : exigirIntegrante(projeto, solicitante);
        exigirEmAndamento(item);
        var tarefa = buscar(projeto, id);
        if (ator != null) {
            exigirResponsavel(ator, tarefa);
            if (idContribuicao != null && tarefa.estado() != Estado.CONCLUIDA) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Conclua a tarefa para vincular a entrega.");
            }
        }

        if (idContribuicao != null) {
            var contribuicao = contribuicoes.findByIdAndExcluidaEmIsNull(idContribuicao)
                    .orElseThrow(() -> indisponivel("Contribuição"));
            var autor = contribuicao.getParticipacao();
            if (autor.getProjeto().getId() != projeto) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escolha uma contribuição do mesmo projeto.");
            }
            if (ator != null && !autor.getId().equals(ator.getId())) {
                throw proibido("Vincule uma contribuição de sua autoria.");
            }
        }
        tarefas.vincular(projeto, id, idContribuicao);
        return buscar(projeto, id);
    }

    private Projeto bloquear(int id) {
        // Serializa com mudanças de participação, de contribuição e de estado do projeto.
        return projetos.buscarParaAlteracao(id).orElseThrow(() -> indisponivel("Projeto"));
    }

    private Tarefa buscar(int projeto, int id) {
        return tarefas.buscar(projeto, id).orElseThrow(() -> indisponivel("Tarefa"));
    }

    private boolean criador(Projeto projeto, int solicitante) {
        return projeto.getUsuario().getId() == solicitante;
    }

    private void exigirCriador(Projeto projeto, int solicitante) {
        if (!criador(projeto, solicitante)) throw proibido("Somente o criador pode administrar tarefas.");
        exigirEmAndamento(projeto);
    }

    private void exigirEmAndamento(Projeto projeto) {
        if (!"EM_ANDAMENTO".equals(projeto.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Somente projetos em andamento podem alterar tarefas.");
        }
    }

    private Participacao exigirIntegrante(int projeto, int solicitante) {
        return participacoes.findByProjeto_Id(projeto).stream()
                .filter(p -> "ACEITA".equals(p.getStatus()) && p.getUsuario().getId() == solicitante)
                .findFirst().orElseThrow(() -> proibido("Somente integrantes aceitos podem acessar tarefas."));
    }

    private void exigirResponsavel(Participacao ator, Tarefa tarefa) {
        if (!ator.getId().equals(tarefa.idResponsavel())) {
            throw proibido("Você só pode alterar tarefas de sua responsabilidade.");
        }
    }

    private void validarResponsavel(int projeto, Integer idResponsavel) {
        if (idResponsavel == null) return;
        var elegivel = participacoes.findById(idResponsavel)
                .filter(p -> p.getProjeto().getId() == projeto && "ACEITA".equals(p.getStatus()));
        if (elegivel.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escolha um integrante aceito do projeto.");
        }
    }

    private ResponseStatusException proibido(String mensagem) {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, mensagem);
    }

    private ResponseStatusException indisponivel(String item) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, item + " indisponível.");
    }
}
