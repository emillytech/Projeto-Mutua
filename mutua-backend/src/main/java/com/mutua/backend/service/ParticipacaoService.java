
package com.mutua.backend.service;

import com.mutua.backend.repository.ParticipacaoRepository;
import com.mutua.backend.repository.UsuarioRepository;
import com.mutua.backend.repository.ProjetoRepository;
import org.springframework.stereotype.Service;
import com.mutua.backend.model.Participacao;
import com.mutua.backend.model.Projeto;
import com.mutua.backend.repository.ValidacaoRepository;
import com.mutua.backend.dto.ParticipacaoCadastroRequest;
import com.mutua.backend.dto.ParticipacaoResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import com.mutua.backend.dto.ParticipacaoRespostaRequest;
import com.mutua.backend.dto.ParticipacaoAtualizacaoRequest;
import com.mutua.backend.repository.ContribuicaoRepository;

@Service
public class ParticipacaoService {

    private final ParticipacaoRepository participacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ProjetoRepository projetoRepository;
    private final ContribuicaoRepository contribuicaoRepository;

    private final ValidacaoRepository validacaoRepository;

    private final BloqueioProjeto bloqueioProjeto;

    public ParticipacaoService(
            ParticipacaoRepository participacaoRepository,
            UsuarioRepository usuarioRepository,
            ProjetoRepository projetoRepository,
            ContribuicaoRepository contribuicaoRepository,
            ValidacaoRepository validacaoRepository,
            BloqueioProjeto bloqueioProjeto) {

        this.participacaoRepository = participacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.projetoRepository = projetoRepository;
        this.contribuicaoRepository = contribuicaoRepository;
        this.validacaoRepository = validacaoRepository;
        this.bloqueioProjeto = bloqueioProjeto;
    }

    @Transactional
    public ParticipacaoResponse cadastrar(ParticipacaoCadastroRequest dados, Integer idSolicitante) {

        var projeto = projetoRepository.buscarParaAlteracao(dados.idProjeto())
           .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Projeto não encontrado"
            ));

        validarCriador(projeto, idSolicitante);

        if (!"EM_ANDAMENTO".equals(projeto.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Somente projetos em andamento podem receber convites");
        }

        var usuario = usuarioRepository.findById(dados.idUsuario())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        if (projeto.getUsuario().getId().equals(dados.idUsuario())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "O criador do projeto não precisa receber um convite"
            );
        }

        if (participacaoRepository.existsByUsuario_IdAndProjeto_Id(
               dados.idUsuario(), dados.idProjeto())) {
                
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Usuário já participa deste projeto"
            );
        }

        Participacao participacao = new Participacao();

        participacao.setUsuario(usuario);
        participacao.setProjeto(projeto);
        participacao.setPapel(dados.papel());
        participacao.setDescricaoPapel(dados.descricaoPapel());
        participacao.setStatus("PENDENTE");
        participacao.setDataConvite(LocalDateTime.now());
        participacao.setDataResposta(null);

        Participacao salva = participacaoRepository.save(participacao);

        return converterParaResponse(salva);
    }

    @Transactional(readOnly = true)
    public List<ParticipacaoResponse> listarTodos() {

        return participacaoRepository.findAll()
            .stream()
            .map(this::converterParaResponse)
            .toList();
    }
    
    @Transactional(readOnly = true)
    public Optional<ParticipacaoResponse> buscarExperienciaVisitavel(Integer id) {
        return participacaoRepository.buscarExperienciaVisitavel(id)
                .map(this::converterParaResponse);
    }

    @Transactional(readOnly = true)
    public Optional<ParticipacaoResponse> buscarPorId(Integer id) {
    
        return participacaoRepository.findById(id)
            .map(this::converterParaResponse);
    }


    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ParticipacaoResponse responderConvite(
            Integer id, ParticipacaoRespostaRequest dados, Integer idSolicitante) {

      Participacao participacao = bloqueioProjeto.participacaoParaAlteracao(id)
       .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Participação não encontrada"
        ));

        if (!participacao.getUsuario().getId().equals(idSolicitante)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Somente o destinatário pode responder ao convite");
        }

        if (!"PENDENTE".equals(participacao.getStatus())) {
           throw new ResponseStatusException(
              HttpStatus.CONFLICT,
              "Este convite já foi respondido"
            );
        }

        if (!"EM_ANDAMENTO".equals(participacao.getProjeto().getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Somente convites de projetos em andamento podem ser respondidos");
        }

        if (dados.aceitar()) {
            participacao.setStatus("ACEITA");
        } else {
            participacao.setStatus("RECUSADA");
        }

        participacao.setDataResposta(LocalDateTime.now());

        Participacao salva = participacaoRepository.save(participacao);

        return converterParaResponse(salva);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Optional<ParticipacaoResponse> atualizar(
            Integer id, ParticipacaoAtualizacaoRequest dados, Integer idSolicitante) {

        return bloqueioProjeto.participacaoParaAlteracao(id).map(participacao -> {
            validarCriador(participacao.getProjeto(), idSolicitante);

            participacao.setPapel(dados.papel());
            participacao.setDescricaoPapel(dados.descricaoPapel());

            Participacao atualizada = participacaoRepository.save(participacao);

            return converterParaResponse(atualizada);
        });
    }

    
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public boolean excluir(Integer id, Integer idSolicitante) {

        Participacao participacao = bloqueioProjeto
                .participacaoParaAlteracao(id)
                .orElse(null);

        if (participacao == null) {
            return false;
        }

        validarCriador(participacao.getProjeto(), idSolicitante);

        Integer idCriador = participacao.getProjeto()
                .getUsuario().getId();

        Integer idParticipante = participacao.getUsuario().getId();

        // Impede a exclusão do criador do projeto
        if (idCriador.equals(idParticipante)) {
            throw new ResponseStatusException(
                   HttpStatus.CONFLICT,
                   "A participação do criador não pode ser excluída"
            );
        }

        if ("REMOVIDA".equals(participacao.getStatus())) {
            return true;
        }

        if (!"PENDENTE".equals(participacao.getStatus())
                || participacao.getDataResposta() != null
                || contribuicaoRepository.existsByParticipacao_Id(id)
                || validacaoRepository.existsByUsuario_IdAndContribuicao_Participacao_Projeto_Id(
                        idParticipante, participacao.getProjeto().getId())) {
            participacao.setStatus("REMOVIDA");
        } else {
            participacaoRepository.delete(participacao);
        }

        return true;
    }

    private void validarCriador(Projeto projeto, Integer idSolicitante) {
        if (!projeto.getUsuario().getId().equals(idSolicitante)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Somente o criador pode administrar as participações");
        }
    }

    private ParticipacaoResponse converterParaResponse(Participacao participacao) {

      return new ParticipacaoResponse(
        participacao.getId(),
        participacao.getUsuario().getId(),
        participacao.getProjeto().getId(),
        participacao.getPapel(),
        participacao.getDescricaoPapel(),
        participacao.getStatus(),
        participacao.getDataConvite(),
        participacao.getDataResposta()
      );
    }


}

