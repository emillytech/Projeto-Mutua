
package com.mutua.backend.service;

import com.mutua.backend.repository.ContribuicaoRepository;
import org.springframework.stereotype.Service;
import com.mutua.backend.dto.ContribuicaoCadastroRequest;
import com.mutua.backend.dto.ContribuicaoResponse;
import com.mutua.backend.model.Contribuicao;
import com.mutua.backend.model.Participacao;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import com.mutua.backend.dto.ContribuicaoAtualizacaoRequest;
import com.mutua.backend.repository.EvidenciaRepository;

@Service
public class ContribuicaoService {

    private final ContribuicaoRepository contribuicaoRepository;
    private final EvidenciaRepository evidenciaRepository;

    private final BloqueioProjeto bloqueioProjeto;

    public ContribuicaoService(
            ContribuicaoRepository contribuicaoRepository,
            EvidenciaRepository evidenciaRepository,
            BloqueioProjeto bloqueioProjeto) {

        this.contribuicaoRepository = contribuicaoRepository;
        this.evidenciaRepository = evidenciaRepository;
        this.bloqueioProjeto = bloqueioProjeto;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ContribuicaoResponse cadastrar(ContribuicaoCadastroRequest dados, Integer idUsuario) {

        Participacao participacao = bloqueioProjeto
                .participacaoParaAlteracao(dados.idParticipacao())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Participação não encontrada"));

        Contribuicao contribuicao = new Contribuicao();
        contribuicao.setParticipacao(participacao);

        validarAutoria(contribuicao, idUsuario);
        validarParticipacaoAceita(participacao);
        validarProjetoEmAndamento(contribuicao);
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
                salva.getDataAtualizacao());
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

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Optional<ContribuicaoResponse> atualizar(
            Integer id,
            ContribuicaoAtualizacaoRequest dados,
            Integer idUsuario) {

        return bloqueioProjeto.contribuicaoParaAlteracao(id)
                .map(contribuicao -> {

                    validarProjetoEmAndamento(contribuicao);
                    validarAutoria(contribuicao, idUsuario);
                    validarParticipacaoAceita(contribuicao.getParticipacao());

                    contribuicao.setTitulo(dados.titulo());
                    contribuicao.setDescricao(dados.descricao());
                    contribuicao.setTecnologias(dados.tecnologias());

                    if ("SUBMETIDA".equals(contribuicao.getSituacao())) {
                        contribuicao.setRevisao(
                                contribuicao.getRevisao() + 1);
                    }

                    contribuicao.setDataAtualizacao(
                            LocalDateTime.now());

                    Contribuicao atualizada = contribuicaoRepository.save(contribuicao);

                    return converterParaResponse(atualizada);
                });
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public boolean excluir(Integer id, Integer idUsuario) {

        Optional<Contribuicao> encontrada = bloqueioProjeto.contribuicaoParaAlteracao(id);

        if (encontrada.isEmpty()) {
            return false;
        }

        Contribuicao contribuicao = encontrada.get();

        validarProjetoEmAndamento(contribuicao);
        validarAutoria(contribuicao, idUsuario);
        validarParticipacaoAceita(contribuicao.getParticipacao());

        LocalDateTime agora = LocalDateTime.now();

        contribuicao.setExcluidaEm(agora);
        contribuicao.setDataAtualizacao(agora);

        contribuicaoRepository.save(contribuicao);

        return true;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Optional<ContribuicaoResponse> submeter(
            Integer id, Integer idUsuario) {

        return bloqueioProjeto.contribuicaoParaAlteracao(id)
                .map(contribuicao -> {

                    validarAutoria(contribuicao, idUsuario);
                    validarParticipacaoAceita(contribuicao.getParticipacao());

                    validarProjetoEmAndamento(contribuicao);

                    if (!"RASCUNHO".equals(contribuicao.getSituacao())) {
                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "A contribuição não está em RASCUNHO");
                    }

                    if (contribuicao.getTitulo() == null
                            || contribuicao.getTitulo().isBlank()
                            || contribuicao.getDescricao() == null
                            || contribuicao.getDescricao().isBlank()) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Título e descrição são obrigatórios para submissão");
                    }

                    boolean possuiEvidencia = evidenciaRepository
                            .existsByContribuicao_IdAndExcluidaEmIsNull(id);

                    if (!possuiEvidencia) {
                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "A contribuição precisa ter pelo menos uma evidência ativa");
                    }

                    contribuicao.setSituacao("SUBMETIDA");
                    contribuicao.setDataAtualizacao(LocalDateTime.now());

                    Contribuicao salva = contribuicaoRepository.save(contribuicao);

                    return converterParaResponse(salva);
                });
    }

    static void validarParticipacaoAceita(Participacao participacao) {
        if (!"ACEITA".equals(participacao.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "A participação precisa estar aceita para produzir contribuições");
        }
    }

    private void validarAutoria(
            Contribuicao contribuicao,
            Integer idUsuario) {

        Integer idAutor = contribuicao
                .getParticipacao()
                .getUsuario()
                .getId();

        if (!idAutor.equals(idUsuario)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Somente o autor pode modificar esta contribuição");
        }
    }

    private void validarProjetoEmAndamento(Contribuicao contribuicao) {

        String statusProjeto = String.valueOf(
                contribuicao.getParticipacao()
                        .getProjeto()
                        .getStatus());

        if (!"EM_ANDAMENTO".equals(statusProjeto)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Contribuições só podem ser modificadas em projetos em andamento");
        }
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
                contribuicao.getDataAtualizacao());
    }

}
