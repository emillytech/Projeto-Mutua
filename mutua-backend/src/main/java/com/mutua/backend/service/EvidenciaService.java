
package com.mutua.backend.service;

import com.mutua.backend.repository.EvidenciaRepository;
import com.mutua.backend.repository.ContribuicaoRepository;
import org.springframework.stereotype.Service;
import com.mutua.backend.dto.EvidenciaCadastroRequest;
import com.mutua.backend.dto.EvidenciaResponse;
import com.mutua.backend.model.Contribuicao;
import com.mutua.backend.model.Evidencia;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Optional;
import com.mutua.backend.dto.EvidenciaAtualizacaoRequest;
import java.time.LocalDateTime;

@Service
public class EvidenciaService {

    private final EvidenciaRepository evidenciaRepository;
    private final ContribuicaoRepository contribuicaoRepository;

    public EvidenciaService(
            EvidenciaRepository evidenciaRepository,
            ContribuicaoRepository contribuicaoRepository) {

        this.evidenciaRepository = evidenciaRepository;
        this.contribuicaoRepository = contribuicaoRepository;
    }

    @Transactional
    public EvidenciaResponse cadastrar(
            EvidenciaCadastroRequest dados,
            Integer idUsuario) {

        Contribuicao contribuicao = contribuicaoRepository
                .findByIdAndExcluidaEmIsNull(dados.idContribuicao())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Contribuição não encontrada ou excluída"));

        validarAutoria(contribuicao, idUsuario);

        validarProjetoEmAndamento(contribuicao);
        
        validarUrl(dados.url());

        Evidencia evidencia = new Evidencia();

        evidencia.setContribuicao(contribuicao);
        evidencia.setTipo(dados.tipo());
        evidencia.setTitulo(dados.titulo());
        evidencia.setUrl(dados.url());
        evidencia.setDescricao(dados.descricao());

        Evidencia salva = evidenciaRepository.save(evidencia);

        atualizarRevisaoSeSubmetida(contribuicao);

        return new EvidenciaResponse(
                salva.getId(),
                salva.getContribuicao().getId(),
                salva.getTipo(),
                salva.getTitulo(),
                salva.getUrl(),
                salva.getDescricao());
    }

    private void validarUrl(String url) {

        if (url == null || url.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A URL é obrigatória");
        }

        try {
            URI endereco = new URI(url);

            String esquema = endereco.getScheme();

            boolean esquemaValido = "http".equalsIgnoreCase(esquema)
                    || "https".equalsIgnoreCase(esquema);

            if (!esquemaValido || endereco.getHost() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "A URL deve utilizar HTTP ou HTTPS e possuir um endereço válido");
            }

        } catch (URISyntaxException erro) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Formato de URL inválido");
        }
    }

    @Transactional(readOnly = true)
    public List<EvidenciaResponse> listarTodos() {

        return evidenciaRepository
                .findByExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull()
                .stream()
                .map(this::converterParaResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<EvidenciaResponse> buscarPorId(Integer id) {

        return evidenciaRepository
                .findByIdAndExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull(id)
                .map(this::converterParaResponse);
    }

    @Transactional
    public Optional<EvidenciaResponse> atualizar(
            Integer id,
            EvidenciaAtualizacaoRequest dados,
            Integer idUsuario) {

        return evidenciaRepository
                .findByIdAndExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull(id)
                .map(evidencia -> {

                    validarAutoria(evidencia.getContribuicao(), idUsuario);

                    validarProjetoEmAndamento(evidencia.getContribuicao());

                    validarUrl(dados.url());

                    evidencia.setTipo(dados.tipo());
                    evidencia.setTitulo(dados.titulo());
                    evidencia.setUrl(dados.url());
                    evidencia.setDescricao(dados.descricao());

                    Evidencia atualizada = evidenciaRepository.save(evidencia);

                    atualizarRevisaoSeSubmetida(evidencia.getContribuicao());

                    return converterParaResponse(atualizada);
                });
    }

    @Transactional
    public boolean excluir(Integer id, Integer idUsuario) {

        Optional<Evidencia> encontrada = evidenciaRepository
                .findByIdAndExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull(id);

        if (encontrada.isEmpty()) {
            return false;
        }

        Evidencia evidencia = encontrada.get();

        validarAutoria(evidencia.getContribuicao(), idUsuario);

        validarProjetoEmAndamento(evidencia.getContribuicao());

        evidencia.setExcluidaEm(LocalDateTime.now());

        evidenciaRepository.save(evidencia);

        atualizarRevisaoSeSubmetida(evidencia.getContribuicao());

        return true;
    }

    private void validarProjetoEmAndamento(Contribuicao contribuicao) {

        String statusProjeto = String.valueOf(
                contribuicao.getParticipacao()
                        .getProjeto()
                        .getStatus());

        if (!"EM_ANDAMENTO".equals(statusProjeto)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Evidências só podem ser modificadas em projetos em andamento");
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
                    "Somente o autor da contribuição pode modificar suas evidências");
        }
    }

    private void atualizarRevisaoSeSubmetida(Contribuicao contribuicao) {

        if (!"SUBMETIDA".equals(contribuicao.getSituacao())) {
            return;
        }

        contribuicao.setRevisao(contribuicao.getRevisao() + 1);
        contribuicao.setDataAtualizacao(LocalDateTime.now());

        contribuicaoRepository.save(contribuicao);
    }

    private EvidenciaResponse converterParaResponse(Evidencia evidencia) {

        return new EvidenciaResponse(
                evidencia.getId(),
                evidencia.getContribuicao().getId(),
                evidencia.getTipo(),
                evidencia.getTitulo(),
                evidencia.getUrl(),
                evidencia.getDescricao());
    }

}
