
package com.mutua.backend.service;

import com.mutua.backend.repository.ValidacaoRepository;
import com.mutua.backend.repository.ContribuicaoRepository;
import com.mutua.backend.repository.ParticipacaoRepository;
import com.mutua.backend.repository.UsuarioRepository;

import org.springframework.stereotype.Service;

import com.mutua.backend.dto.ValidacaoCadastroRequest;
import com.mutua.backend.dto.ValidacaoResponse;
import com.mutua.backend.model.Contribuicao;
import com.mutua.backend.model.Usuario;
import com.mutua.backend.model.Validacao;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Optional;

@Service
public class ValidacaoService {

        private final ValidacaoRepository validacaoRepository;
        private final ContribuicaoRepository contribuicaoRepository;
        private final ParticipacaoRepository participacaoRepository;
        private final UsuarioRepository usuarioRepository;

        private final BloqueioProjeto bloqueioProjeto;

        public ValidacaoService(
                        ValidacaoRepository validacaoRepository,
                        ContribuicaoRepository contribuicaoRepository,
                        ParticipacaoRepository participacaoRepository,
                        UsuarioRepository usuarioRepository,
                        BloqueioProjeto bloqueioProjeto) {

                this.validacaoRepository = validacaoRepository;
                this.contribuicaoRepository = contribuicaoRepository;
                this.participacaoRepository = participacaoRepository;
                this.usuarioRepository = usuarioRepository;
                this.bloqueioProjeto = bloqueioProjeto;
        }

        @Transactional(isolation = Isolation.READ_COMMITTED)
        public ValidacaoResponse cadastrar(ValidacaoCadastroRequest dados) {

                Contribuicao contribuicao = bloqueioProjeto
                                .contribuicaoParaAlteracao(dados.idContribuicao())
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Contribuição não encontrada ou excluída"));

                Integer revisaoAtual = contribuicao.getRevisao();
                if (!revisaoAtual.equals(dados.revisaoEsperada())) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "A revisão da contribuição mudou. Confira o conteúdo atualizado.");
                }

                if (!"SUBMETIDA".equals(contribuicao.getSituacao())) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "A contribuição precisa estar submetida para receber validações");
                }

                Usuario validador = usuarioRepository
                                .findById(dados.idUsuario())
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Usuário não encontrado"));

                Integer idAutor = contribuicao.getParticipacao()
                                .getUsuario().getId();

                if (idAutor.equals(validador.getId())) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "O autor não pode validar a própria contribuição");
                }

                Integer idProjeto = contribuicao.getParticipacao()
                                .getProjeto().getId();

                boolean participanteAceito = participacaoRepository
                                .findByProjeto_IdAndUsuario_Id(idProjeto, validador.getId())
                                .filter(participacao -> "ACEITA".equals(participacao.getStatus()))
                                .isPresent();

                if (!participanteAceito) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "O validador precisa participar do projeto com status ACEITA");
                }

                Validacao validacao = validacaoRepository
                                .findByContribuicao_IdAndUsuario_IdAndRevisaoContribuicao(
                                                contribuicao.getId(), validador.getId(), revisaoAtual)
                                .map(existente -> {
                                        if (existente.getRevogadaEm() == null) {
                                                throw new ResponseStatusException(
                                                                HttpStatus.CONFLICT,
                                                                "O usuário já validou esta revisão");
                                        }
                                        return existente;
                                })
                                .orElseGet(() -> {
                                        Validacao nova = new Validacao();
                                        nova.setContribuicao(contribuicao);
                                        nova.setUsuario(validador);
                                        nova.setRevisaoContribuicao(revisaoAtual);
                                        return nova;
                                });
                validacao.setDataValidacao(LocalDateTime.now());
                validacao.setRevogadaEm(null);

                return converterParaResponse(validacaoRepository.save(validacao));
        }

        @Transactional(readOnly = true)
        public List<ValidacaoResponse> listarTodos() {

                return validacaoRepository.findAll()
                                .stream()
                                .map(this::converterParaResponse)
                                .toList();
        }

        @Transactional(readOnly = true)
        public Optional<ValidacaoResponse> buscarPorId(Integer id) {

                return validacaoRepository.findById(id)
                                .map(this::converterParaResponse);
        }

        @Transactional(readOnly = true)
        public List<ValidacaoResponse> listarPorContribuicao(
                        Integer idContribuicao) {

                return validacaoRepository
                                .findByContribuicao_Id(idContribuicao)
                                .stream()
                                .map(this::converterParaResponse)
                                .toList();
        }

        @Transactional
        public Optional<ValidacaoResponse> revogar(
                        Integer id, Integer idUsuario) {

                return validacaoRepository.buscarParaAlteracao(id)
                                .map(validacao -> {

                                        if (!validacao.getUsuario().getId().equals(idUsuario)) {
                                                throw new ResponseStatusException(
                                                                HttpStatus.FORBIDDEN,
                                                                "Somente o autor da validação pode revogá-la");
                                        }

                                        if (validacao.getRevogadaEm() != null) {
                                                throw new ResponseStatusException(
                                                                HttpStatus.CONFLICT,
                                                                "Esta validação já foi revogada");
                                        }

                                        validacao.setRevogadaEm(LocalDateTime.now());

                                        Validacao atualizada = validacaoRepository.save(validacao);

                                        return converterParaResponse(atualizada);
                                });
        }

        @Transactional(readOnly = true)
        public long contarValidacoesAtivas(Integer idContribuicao) {

                Contribuicao contribuicao = contribuicaoRepository
                                .findByIdAndExcluidaEmIsNull(idContribuicao)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Contribuição não encontrada ou excluída"));

                return validacaoRepository
                                .countByContribuicao_IdAndRevisaoContribuicaoAndRevogadaEmIsNull(
                                                contribuicao.getId(),
                                                contribuicao.getRevisao());
        }

        private ValidacaoResponse converterParaResponse(Validacao validacao) {

                return new ValidacaoResponse(
                                validacao.getId(),
                                validacao.getContribuicao().getId(),
                                validacao.getUsuario().getId(),
                                validacao.getRevisaoContribuicao(),
                                validacao.getDataValidacao(),
                                validacao.getRevogadaEm());
        }

}
