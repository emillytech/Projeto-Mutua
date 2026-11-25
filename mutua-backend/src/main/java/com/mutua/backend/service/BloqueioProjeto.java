package com.mutua.backend.service;

import com.mutua.backend.model.Contribuicao;
import com.mutua.backend.model.Participacao;
import com.mutua.backend.model.Projeto;
import com.mutua.backend.repository.ContribuicaoRepository;
import com.mutua.backend.repository.EvidenciaRepository;
import com.mutua.backend.repository.ParticipacaoRepository;
import com.mutua.backend.repository.ProjetoRepository;
import java.util.Optional;
import org.springframework.stereotype.Component;

@Component
public class BloqueioProjeto {

    private final ProjetoRepository projetos;
    private final ParticipacaoRepository participacoes;
    private final ContribuicaoRepository contribuicoes;
    private final EvidenciaRepository evidencias;

    public BloqueioProjeto(ProjetoRepository projetos, ParticipacaoRepository participacoes,
            ContribuicaoRepository contribuicoes, EvidenciaRepository evidencias) {
        this.projetos = projetos;
        this.participacoes = participacoes;
        this.contribuicoes = contribuicoes;
        this.evidencias = evidencias;
    }

    // Buscar apenas o ID antes do bloqueio evita carregar entidades com estado antigo.
    // Os chamadores usam READ_COMMITTED e mantêm o bloqueio até o fim da transação.
    public Optional<Participacao> participacaoParaAlteracao(Integer id) {
        return participacoes.buscarIdProjeto(id)
                .flatMap(projetos::buscarParaAlteracao)
                .flatMap(projeto -> participacoes.buscarParaAlteracao(id));
    }

    public Optional<Contribuicao> contribuicaoParaAlteracao(Integer id) {
        return contribuicoes.buscarIdProjeto(id)
                .flatMap(projetos::buscarParaAlteracao)
                .flatMap(projeto -> contribuicoes.buscarAtivaParaAlteracao(id));
    }

    public Optional<Projeto> porEvidencia(Integer id) {
        return evidencias.buscarIdProjeto(id).flatMap(projetos::buscarParaAlteracao);
    }
}
