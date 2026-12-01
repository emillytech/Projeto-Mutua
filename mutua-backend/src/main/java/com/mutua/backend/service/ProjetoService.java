
package com.mutua.backend.service;

import com.mutua.backend.model.Projeto;
import com.mutua.backend.repository.OportunidadeRepository;
import com.mutua.backend.repository.ProjetoRepository;
import com.mutua.backend.repository.TarefaRepository;
import com.mutua.backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.mutua.backend.dto.ProjetoCadastroRequest;
import com.mutua.backend.dto.ProjetoResponse;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;
import com.mutua.backend.dto.ProjetoAtualizacaoRequest;
import com.mutua.backend.model.Participacao;
import com.mutua.backend.repository.ParticipacaoRepository;
import java.time.LocalDateTime;
import com.mutua.backend.repository.ContribuicaoRepository;
import java.time.LocalDate;
import java.util.List;

@Service
public class ProjetoService {

    private final ProjetoRepository projetoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ParticipacaoRepository participacaoRepository;
    private final ContribuicaoRepository contribuicaoRepository;
    private final TarefaRepository tarefaRepository;
    private final OportunidadeRepository oportunidadeRepository;

    public ProjetoService(
            ProjetoRepository projetoRepository,
            UsuarioRepository usuarioRepository,
            ParticipacaoRepository participacaoRepository,
            ContribuicaoRepository contribuicaoRepository,
            TarefaRepository tarefaRepository,
            OportunidadeRepository oportunidadeRepository) {

        this.projetoRepository = projetoRepository;
        this.usuarioRepository = usuarioRepository;
        this.participacaoRepository = participacaoRepository;
        this.contribuicaoRepository = contribuicaoRepository;
        this.tarefaRepository = tarefaRepository;
        this.oportunidadeRepository = oportunidadeRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjetoResponse> listarVisiveis(Integer idSolicitante) {
        return projetoRepository.listarVisiveis(idSolicitante)
                .stream()
                .map(this::converterParaResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<ProjetoResponse> buscarVisivel(Integer id, Integer idSolicitante) {
        return projetoRepository.buscarVisivel(id, idSolicitante)
                .map(this::converterParaResponse);
    }

    @Transactional
    public Optional<ProjetoResponse> atualizar(
            Integer id,
            ProjetoAtualizacaoRequest dados,
            Integer idUsuario) {

        return projetoRepository.buscarParaAlteracao(id).map(projeto -> {

            validarCriador(projeto, idUsuario);

            validarDadosProjeto(
                    dados.status(),
                    dados.dataInicio(),
                    dados.dataFim());
            validarTransicao(projeto.getStatus(), dados.status());

            projeto.setTitulo(dados.titulo());
            projeto.setDescricao(dados.descricao());
            projeto.setObjetivo(dados.objetivo());
            projeto.setContexto(dados.contexto());
            projeto.setStatus(dados.status());
            projeto.setDataInicio(dados.dataInicio());
            projeto.setDataFim(dados.dataFim());

            Projeto projetoAtualizado = projetoRepository.save(projeto);

            return converterParaResponse(projetoAtualizado);
        });
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public boolean excluir(Integer id, Integer idUsuario) {

        Projeto projeto = projetoRepository.buscarParaAlteracao(id).orElse(null);

        if (projeto == null) {
            return false;
        }

        validarCriador(projeto, idUsuario);

        List<Participacao> participacoes = participacaoRepository.findByProjeto_Id(id);

        Integer idCriador = projeto.getUsuario().getId();

        // Verifica se existem participantes além do criador
        boolean possuiOutrosParticipantes = participacoes.stream()
                .anyMatch(participacao -> !participacao.getUsuario().getId().equals(idCriador));

        if (possuiOutrosParticipantes) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "O projeto possui outros participantes e não pode ser excluído");
        }

        // Verifica também contribuições excluídas logicamente
        boolean possuiContribuicoes = participacoes.stream()
                .anyMatch(participacao -> contribuicaoRepository.existsByParticipacao_Id(
                        participacao.getId()));

        if (possuiContribuicoes) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "O projeto possui contribuições e não pode ser excluído");
        }

        if (tarefaRepository.existeNoProjeto(id) || oportunidadeRepository.existeVagaNoProjeto(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "O projeto possui tarefas ou vagas e não pode ser excluído");
        }

        // Remove o vínculo do criador antes de excluir o projeto
        participacaoRepository.deleteAll(participacoes);
        participacaoRepository.flush();

        projetoRepository.delete(projeto);

        return true;
    }

    @Transactional
    public ProjetoResponse cadastrar(ProjetoCadastroRequest dados) {
        var usuario = usuarioRepository.findById(dados.idUsuario())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário criador não encontrado"));

        validarDadosProjeto(
                dados.status(),
                dados.dataInicio(),
                dados.dataFim());

        Projeto projeto = new Projeto();

        projeto.setUsuario(usuario);
        projeto.setTitulo(dados.titulo());
        projeto.setDescricao(dados.descricao());
        projeto.setObjetivo(dados.objetivo());
        projeto.setContexto(dados.contexto());
        projeto.setStatus(dados.status());
        projeto.setDataInicio(dados.dataInicio());
        projeto.setDataFim(dados.dataFim());

        Projeto projetoSalvo = projetoRepository.save(projeto);

        Participacao participacaoCriador = new Participacao();

        participacaoCriador.setUsuario(usuario);
        participacaoCriador.setProjeto(projetoSalvo);
        participacaoCriador.setPapel("Criador");
        participacaoCriador.setDescricaoPapel("Responsável pela criação do projeto");
        participacaoCriador.setStatus("ACEITA");

        LocalDateTime agora = LocalDateTime.now();

        participacaoCriador.setDataConvite(agora);
        participacaoCriador.setDataResposta(agora);

        participacaoRepository.save(participacaoCriador);

        return converterParaResponse(projetoSalvo);
    }

    private void validarTransicao(String anterior, String novo) {
        if (anterior.equals(novo)
                || ("RASCUNHO".equals(anterior) && "EM_ANDAMENTO".equals(novo))
                || ("EM_ANDAMENTO".equals(anterior) && "CONCLUIDO".equals(novo))) {
            return;
        }

        throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Transição de status do projeto não permitida");
    }

    private void validarDadosProjeto(
            String status,
            LocalDate dataInicio,
            LocalDate dataFim) {

        if (!"RASCUNHO".equals(status)
                && !"EM_ANDAMENTO".equals(status)
                && !"CONCLUIDO".equals(status)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status do projeto inválido");
        }

        if (dataInicio != null
                && dataFim != null
                && dataFim.isBefore(dataInicio)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A data de término não pode ser anterior à data de início");
        }
    }

    private void validarCriador(Projeto projeto, Integer idUsuario) {

        Integer idCriador = projeto.getUsuario().getId();

        if (!idCriador.equals(idUsuario)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Somente o criador pode administrar este projeto");
        }
    }

    private ProjetoResponse converterParaResponse(Projeto projeto) {
        return new ProjetoResponse(
                projeto.getId(),
                projeto.getUsuario().getId(),
                projeto.getTitulo(),
                projeto.getDescricao(),
                projeto.getObjetivo(),
                projeto.getContexto(),
                projeto.getStatus(),
                projeto.getDataInicio(),
                projeto.getDataFim());

    }

}
