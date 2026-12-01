
package com.mutua.backend.service;

import com.mutua.backend.repository.EvidenciaRepository;
import com.mutua.backend.repository.ContribuicaoRepository;
import org.springframework.stereotype.Service;
import com.mutua.backend.dto.EvidenciaCadastroRequest;
import com.mutua.backend.dto.EvidenciaResponse;
import com.mutua.backend.model.Contribuicao;
import com.mutua.backend.model.Evidencia;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import com.mutua.backend.dto.EvidenciaAtualizacaoRequest;
import java.time.LocalDateTime;

@Service
public class EvidenciaService {

    private static final Set<String> TIPOS = Set.of(
            "REPOSITORIO", "DEPLOY", "FIGMA", "DOCUMENTO", "APRESENTACAO", "VIDEO", "OUTRO");

    private final EvidenciaRepository evidenciaRepository;
    private final ContribuicaoRepository contribuicaoRepository;

    private final BloqueioProjeto bloqueioProjeto;

    public EvidenciaService(
            EvidenciaRepository evidenciaRepository,
            ContribuicaoRepository contribuicaoRepository,
            BloqueioProjeto bloqueioProjeto) {

        this.evidenciaRepository = evidenciaRepository;
        this.contribuicaoRepository = contribuicaoRepository;
        this.bloqueioProjeto = bloqueioProjeto;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public EvidenciaResponse cadastrar(
            EvidenciaCadastroRequest dados,
            Integer idUsuario) {

        Contribuicao contribuicao = bloqueioProjeto
                .contribuicaoParaAlteracao(dados.idContribuicao())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Contribuição não encontrada ou excluída"));

        validarEscrita(contribuicao, idUsuario);
        
        validarTipo(dados.tipo());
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

    private void validarTipo(String tipo) {
        if (tipo == null || !TIPOS.contains(tipo)) {
            throw new TipoInvalidoException();
        }
    }

    public static class TipoInvalidoException extends ResponseStatusException {
        public TipoInvalidoException() {
            super(HttpStatus.BAD_REQUEST,
                    "Tipo de evidência inválido. Use REPOSITORIO, DEPLOY, FIGMA, DOCUMENTO, APRESENTACAO, VIDEO ou OUTRO.");
        }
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

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Optional<EvidenciaResponse> atualizar(
            Integer id,
            EvidenciaAtualizacaoRequest dados,
            Integer idUsuario) {

        return buscarParaAlteracao(id).map(evidencia -> {

                    validarEscrita(evidencia.getContribuicao(), idUsuario);

                    validarTipo(dados.tipo());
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

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public boolean excluir(Integer id, Integer idUsuario) {

        Optional<Evidencia> encontrada = buscarParaAlteracao(id);

        if (encontrada.isEmpty()) {
            return false;
        }

        Evidencia evidencia = encontrada.get();
        Contribuicao contribuicao = evidencia.getContribuicao();

        validarEscrita(contribuicao, idUsuario);

        if ("SUBMETIDA".equals(contribuicao.getSituacao())
                && !evidenciaRepository.existsByContribuicao_IdAndIdNotAndExcluidaEmIsNull(contribuicao.getId(), id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Uma contribuição submetida deve manter pelo menos uma evidência ativa");
        }

        evidencia.setExcluidaEm(LocalDateTime.now());

        evidenciaRepository.save(evidencia);

        atualizarRevisaoSeSubmetida(contribuicao);

        return true;
    }

    private Optional<Evidencia> buscarParaAlteracao(Integer id) {
        return bloqueioProjeto.porEvidencia(id)
                .flatMap(projeto -> evidenciaRepository
                        .findByIdAndExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull(id));
    }

    private void validarEscrita(Contribuicao contribuicao, Integer idUsuario) {
        validarAutoria(contribuicao, idUsuario);
        ContribuicaoService.validarParticipacaoAceita(contribuicao.getParticipacao());
        validarProjetoEmAndamento(contribuicao);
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
