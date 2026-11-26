package com.mutua.backend.service;

import com.mutua.backend.dto.Oportunidades.*;
import com.mutua.backend.model.Participacao;
import com.mutua.backend.model.Projeto;
import com.mutua.backend.repository.OportunidadeRepository;
import com.mutua.backend.repository.ParticipacaoRepository;
import com.mutua.backend.repository.ProjetoRepository;
import com.mutua.backend.repository.UsuarioRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class OportunidadeService {
    private final OportunidadeRepository oportunidades;
    private final ProjetoRepository projetos;
    private final UsuarioRepository usuarios;
    private final ParticipacaoRepository participacoes;

    public OportunidadeService(OportunidadeRepository oportunidades, ProjetoRepository projetos,
            UsuarioRepository usuarios, ParticipacaoRepository participacoes) {
        this.oportunidades = oportunidades;
        this.projetos = projetos;
        this.usuarios = usuarios;
        this.participacoes = participacoes;
    }

    public List<Vaga> explorar() {
        return oportunidades.explorar();
    }

    public Vaga detalhe(int id) {
        var vaga = vaga(id);
        if (!vaga.aberta() || !"EM_ANDAMENTO".equals(vaga.statusProjeto())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Oportunidade indisponível.");
        }
        return vaga;
    }

    public List<Vaga> gerenciar(int projeto, int solicitante) {
        validarCriador(projetos.findById(projeto).orElseThrow(() -> inexistente("Projeto")), solicitante);
        return oportunidades.vagasDoProjeto(projeto);
    }

    public List<Candidatura> recebidas(int idVaga, int solicitante) {
        validarCriador(vaga(idVaga).idCriador(), solicitante);
        return oportunidades.candidaturasDaVaga(idVaga);
    }

    public List<Candidatura> minhas(int usuario) {
        validarUsuario(usuario);
        return oportunidades.minhasCandidaturas(usuario);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Vaga publicar(int projeto, int solicitante, Publicacao dados) {
        var item = bloquearProjeto(projeto);
        validarCriador(item, solicitante);
        validarAndamento(item);
        return vaga(oportunidades.publicar(projeto, dados));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void encerrar(int idVaga, int solicitante) {
        var projeto = bloquearProjetoDaVaga(idVaga);
        validarCriador(projeto, solicitante);
        oportunidades.encerrar(idVaga);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Candidatura candidatar(int idVaga, int usuario, Inscricao dados) {
        var projeto = bloquearProjetoDaVaga(idVaga);
        if (projeto.getUsuario().getId() == usuario) {
            throw conflito("O criador já integra a equipe deste projeto.");
        }
        validarUsuario(usuario);
        validarDisponibilidade(projeto, vaga(idVaga));
        if (oportunidades.jaSeCandidatou(idVaga, usuario)) {
            throw conflito("Você já enviou uma candidatura para esta vaga.");
        }
        var vinculo = participacoes.findByProjeto_IdAndUsuario_Id(projeto.getId(), usuario);
        if (vinculo.filter(p -> "ACEITA".equals(p.getStatus())).isPresent()) {
            throw conflito("Você já integra a equipe deste projeto.");
        }
        return candidatura(idVaga, oportunidades.candidatar(idVaga, usuario, dados));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void decidir(int idVaga, int id, int solicitante, boolean aceitar) {
        var projeto = bloquearProjetoDaVaga(idVaga);
        validarCriador(projeto, solicitante);
        var inscricao = pendente(idVaga, id);
        if (aceitar) {
            var vaga = vaga(idVaga);
            validarDisponibilidade(projeto, vaga);
            aceitarParticipacao(projeto, vaga, inscricao.idUsuario());
        }
        oportunidades.registrar(id, aceitar ? Situacao.ACEITA : Situacao.RECUSADA);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void cancelar(int idVaga, int id, int solicitante) {
        bloquearProjetoDaVaga(idVaga);
        var inscricao = candidatura(idVaga, id);
        if (inscricao.idUsuario() != solicitante) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Somente o candidato pode cancelar a candidatura.");
        }
        validarPendente(inscricao);
        oportunidades.registrar(id, Situacao.CANCELADA);
    }

    private void aceitarParticipacao(Projeto projeto, Vaga vaga, int usuario) {
        var agora = LocalDateTime.now();
        var participacao = participacoes.findByProjeto_IdAndUsuario_Id(projeto.getId(), usuario)
                .orElseGet(() -> {
                    var nova = new Participacao();
                    nova.setUsuario(usuarios.getReferenceById(usuario));
                    nova.setProjeto(projeto);
                    nova.setDataConvite(agora);
                    return nova;
                });
        if ("ACEITA".equals(participacao.getStatus())) {
            throw conflito("A pessoa já integra a equipe deste projeto.");
        }
        participacao.setPapel(vaga.funcao());
        participacao.setStatus("ACEITA");
        participacao.setDataResposta(agora);
        participacoes.save(participacao);
    }

    private Projeto bloquearProjetoDaVaga(int id) {
        // O mesmo bloqueio é usado para convites, encerramento do projeto e outras escritas do projeto.
        var projeto = oportunidades.projetoDaVaga(id).orElseThrow(() -> inexistente("Vaga"));
        return bloquearProjeto(projeto);
    }

    private Projeto bloquearProjeto(int id) {
        return projetos.buscarParaAlteracao(id).orElseThrow(() -> inexistente("Projeto"));
    }

    private Vaga vaga(int id) {
        return oportunidades.vaga(id).orElseThrow(() -> inexistente("Vaga"));
    }

    private Candidatura candidatura(int vaga, int id) {
        return oportunidades.candidatura(vaga, id).orElseThrow(() -> inexistente("Candidatura"));
    }

    private Candidatura pendente(int vaga, int id) {
        var candidatura = candidatura(vaga, id);
        validarPendente(candidatura);
        return candidatura;
    }

    private void validarUsuario(int id) {
        if (!usuarios.existsById(id)) throw inexistente("Usuário");
    }

    private void validarCriador(Projeto projeto, int solicitante) {
        validarCriador(projeto.getUsuario().getId(), solicitante);
    }

    private void validarCriador(int criador, int solicitante) {
        if (criador != solicitante) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Somente o criador pode administrar a vaga.");
        }
    }

    private void validarAndamento(Projeto projeto) {
        if (!"EM_ANDAMENTO".equals(projeto.getStatus())) {
            throw conflito("O projeto precisa estar em andamento.");
        }
    }

    private void validarDisponibilidade(Projeto projeto, Vaga vaga) {
        validarAndamento(projeto);
        if (!vaga.aberta() || vaga.disponiveis() <= 0) {
            throw conflito("Esta oportunidade está encerrada ou sem lugares disponíveis.");
        }
    }

    private void validarPendente(Candidatura candidatura) {
        if (candidatura.situacao() != Situacao.PENDENTE) {
            throw conflito("A candidatura já foi decidida ou cancelada.");
        }
    }

    private ResponseStatusException inexistente(String item) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, item + " indisponível.");
    }

    private ResponseStatusException conflito(String motivo) {
        return new ResponseStatusException(HttpStatus.CONFLICT, motivo);
    }
}
