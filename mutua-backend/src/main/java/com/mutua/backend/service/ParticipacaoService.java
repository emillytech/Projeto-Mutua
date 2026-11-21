
package com.mutua.backend.service;

import com.mutua.backend.repository.ParticipacaoRepository;
import com.mutua.backend.repository.UsuarioRepository;
import com.mutua.backend.repository.ProjetoRepository;
import org.springframework.stereotype.Service;
import com.mutua.backend.model.Participacao;
import com.mutua.backend.dto.ParticipacaoCadastroRequest;
import com.mutua.backend.dto.ParticipacaoResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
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

    public ParticipacaoService(
            ParticipacaoRepository participacaoRepository,
            UsuarioRepository usuarioRepository,
            ProjetoRepository projetoRepository,
            ContribuicaoRepository contribuicaoRepository) {

        this.participacaoRepository = participacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.projetoRepository = projetoRepository;
        this.contribuicaoRepository = contribuicaoRepository;
    }

    @Transactional
    public ParticipacaoResponse cadastrar(ParticipacaoCadastroRequest dados) {

        var usuario = usuarioRepository.findById(dados.idUsuario())
           .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Usuário não encontrado"
            ));

        var projeto = projetoRepository.findById(dados.idProjeto())
           .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Projeto não encontrado"
            ));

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
    public Optional<ParticipacaoResponse> buscarPorId(Integer id) {
    
        return participacaoRepository.findById(id)
            .map(this::converterParaResponse);
    }


    @Transactional
    public ParticipacaoResponse responderConvite(
            Integer id, ParticipacaoRespostaRequest dados) {

      Participacao participacao = participacaoRepository.findById(id)
       .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Participação não encontrada"
        ));

       if (!"PENDENTE".equals(participacao.getStatus())) {
           throw new ResponseStatusException(
              HttpStatus.CONFLICT,
              "Este convite já foi respondido"
            );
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

    @Transactional
    public Optional<ParticipacaoResponse> atualizar(
            Integer id, ParticipacaoAtualizacaoRequest dados) {

        return participacaoRepository.findById(id).map(participacao -> {

            participacao.setPapel(dados.papel());
            participacao.setDescricaoPapel(dados.descricaoPapel());

            Participacao atualizada = participacaoRepository.save(participacao);

            return converterParaResponse(atualizada);
        });
    }

    
    @Transactional
    public boolean excluir(Integer id) {

        Participacao participacao = participacaoRepository
                .findById(id)
                .orElse(null);

        if (participacao == null) {
            return false;
        }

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

        // Preserva participações que possuem contribuições
        if (contribuicaoRepository.existsByParticipacao_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A participação possui contribuições e não pode ser excluída"
            );
        }

        participacaoRepository.delete(participacao);

        return true;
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

