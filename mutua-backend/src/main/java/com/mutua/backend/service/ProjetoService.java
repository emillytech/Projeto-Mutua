
package com.mutua.backend.service;

import com.mutua.backend.model.Projeto;
import com.mutua.backend.repository.ProjetoRepository;
import com.mutua.backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.mutua.backend.dto.ProjetoCadastroRequest;
import com.mutua.backend.dto.ProjetoResponse;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;
import com.mutua.backend.dto.ProjetoAtualizacaoRequest;

import java.util.List;

@Service
public class ProjetoService {

    private final ProjetoRepository projetoRepository;
    private final UsuarioRepository usuarioRepository;

    public ProjetoService(
            ProjetoRepository projetoRepository,
            UsuarioRepository usuarioRepository) {

        this.projetoRepository = projetoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjetoResponse> listarTodos() {
        return projetoRepository.findAll()
            .stream()
            .map(this::converterParaResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public Optional<ProjetoResponse> buscarPorId(Integer id) {
        return projetoRepository.findById(id)
        .map(this::converterParaResponse);
    }

    @Transactional
    public Optional<ProjetoResponse> atualizar(
        Integer id, ProjetoAtualizacaoRequest dados) {
            
            return projetoRepository.findById(id).map(projeto -> {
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

        @Transactional
        public boolean excluir(Integer id) {

            if (!projetoRepository.existsById(id)) {
                return false;
            }

            projetoRepository.deleteById(id);
            return true;
        }



    public ProjetoResponse cadastrar(ProjetoCadastroRequest dados) {
        var usuario = usuarioRepository.findById(dados.idUsuario())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Usuário criador não encontrado"
            ));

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

        return converterParaResponse(projetoSalvo);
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
                projeto.getDataFim()
            );
        
        }

}

