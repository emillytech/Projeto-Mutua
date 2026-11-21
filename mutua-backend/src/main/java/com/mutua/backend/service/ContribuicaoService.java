
package com.mutua.backend.service;

import com.mutua.backend.repository.ContribuicaoRepository;
import com.mutua.backend.repository.ParticipacaoRepository;
import org.springframework.stereotype.Service;
import com.mutua.backend.dto.ContribuicaoCadastroRequest;
import com.mutua.backend.dto.ContribuicaoResponse;
import com.mutua.backend.model.Contribuicao;
import com.mutua.backend.model.Participacao;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import com.mutua.backend.dto.ContribuicaoAtualizacaoRequest;

@Service
public class ContribuicaoService {

    private final ContribuicaoRepository contribuicaoRepository;
    private final ParticipacaoRepository participacaoRepository;

    public ContribuicaoService(
            ContribuicaoRepository contribuicaoRepository,
            ParticipacaoRepository participacaoRepository) {

        this.contribuicaoRepository = contribuicaoRepository;
        this.participacaoRepository = participacaoRepository;
    }

    @Transactional
    public ContribuicaoResponse cadastrar(ContribuicaoCadastroRequest dados) {

        Participacao participacao = participacaoRepository
            .findById(dados.idParticipacao())
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Participação não encontrada"
            ));

        if (!"ACEITA".equals(participacao.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                   "A participação precisa estar aceita para registrar contribuições"
            );
        }

        Contribuicao contribuicao = new Contribuicao();

        contribuicao.setParticipacao(participacao);
        contribuicao.setTitulo(dados.titulo());
        contribuicao.setDescricao(dados.descricao());
        contribuicao.setTecnologias(dados.tecnologias());

        contribuicao.setSituacao("RASCUNHO");
        contribuicao.setRevisao(1);

        LocalDateTime agora = LocalDateTime.now();

        contribuicao.setDataCriacao(agora);
        contribuicao.setDataAtualizacao(agora);
        contribuicao.setExcluidaEm(null);

        Contribuicao salva = contribuicaoRepository.save(contribuicao);

        return new ContribuicaoResponse(
                salva.getId(),
                salva.getParticipacao().getId(),
                salva.getTitulo(),
                salva.getDescricao(),
                salva.getTecnologias(),
                salva.getSituacao(),
                salva.getRevisao(),
                salva.getDataCriacao(),
                salva.getDataAtualizacao()
        );
    }

    @Transactional(readOnly = true)
    public List<ContribuicaoResponse> listarTodos() {

        return contribuicaoRepository.findByExcluidaEmIsNull()
                .stream()
                .map(this::converterParaResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<ContribuicaoResponse> buscarPorId(Integer id) {

        return contribuicaoRepository
                .findByIdAndExcluidaEmIsNull(id)
                .map(this::converterParaResponse);
    }

    @Transactional
    public Optional<ContribuicaoResponse> atualizar(
            Integer id, ContribuicaoAtualizacaoRequest dados) {

         return contribuicaoRepository
                .findByIdAndExcluidaEmIsNull(id)
                .map(contribuicao -> {

                    contribuicao.setTitulo(dados.titulo());
                    contribuicao.setDescricao(dados.descricao());
                    contribuicao.setTecnologias(dados.tecnologias());

                    contribuicao.setRevisao(
                            contribuicao.getRevisao() + 1
                    );

                     contribuicao.setDataAtualizacao(
                            LocalDateTime.now()
                    );

                    Contribuicao atualizada =
                            contribuicaoRepository.save(contribuicao);

                    return converterParaResponse(atualizada);
                });
    }

    @Transactional
    public boolean excluir(Integer id) {

        Optional<Contribuicao> encontrada = contribuicaoRepository
                .findByIdAndExcluidaEmIsNull(id);

        if (encontrada.isEmpty()) {
            return false;
        }

        Contribuicao contribuicao = encontrada.get();

        LocalDateTime agora = LocalDateTime.now();

        contribuicao.setExcluidaEm(agora);
        contribuicao.setDataAtualizacao(agora);

        contribuicaoRepository.save(contribuicao);

        return true;
    }

    private ContribuicaoResponse converterParaResponse(Contribuicao contribuicao) {

        return new ContribuicaoResponse(
                contribuicao.getId(),
                contribuicao.getParticipacao().getId(),
                contribuicao.getTitulo(),
                contribuicao.getDescricao(),
                contribuicao.getTecnologias(),
                contribuicao.getSituacao(),
                contribuicao.getRevisao(),
                contribuicao.getDataCriacao(),
                contribuicao.getDataAtualizacao()
        );
    }


}
