
package com.mutua.backend.service;

import com.mutua.backend.model.Usuario;
import com.mutua.backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.mutua.backend.repository.ProjetoRepository;
import com.mutua.backend.repository.ParticipacaoRepository;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final ProjetoRepository projetoRepository;
    private final ParticipacaoRepository participacaoRepository;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            ProjetoRepository projetoRepository,
            ParticipacaoRepository participacaoRepository) {

        this.usuarioRepository = usuarioRepository;
        this.projetoRepository = projetoRepository;
        this.participacaoRepository = participacaoRepository;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Usuario cadastrar(Usuario usuario) {

        if (usuarioRepository.existsByEmail(usuario.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "E-mail já cadastrado");
        }
        return usuarioRepository.save(usuario);
    }

    public Optional<Usuario> buscarPorId(Integer id) {
        return usuarioRepository.findById(id);
    }

    public Optional<Usuario> atualizar(
            Integer id,
            Usuario dados,
            Integer idUsuario) {
        return usuarioRepository.findById(id).map(usuario -> {

            if (!usuario.getId().equals(idUsuario)) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Somente o próprio usuário pode editar seu perfil");
            }

            if (usuarioRepository.existsByEmailAndIdNot(dados.getEmail(), id)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "E-mail já cadastrado por outro usuário");
            }

            usuario.setNome(dados.getNome());
            usuario.setEmail(dados.getEmail());
            usuario.setTituloProfissional(dados.getTituloProfissional());
            usuario.setBio(dados.getBio());
            usuario.setAreaInteresse(dados.getAreaInteresse());
            usuario.setCidade(dados.getCidade());
            usuario.setEstado(dados.getEstado());

            return usuarioRepository.save(usuario);
        });
    }

    @Transactional
    public boolean excluir(Integer id) {

        if (!usuarioRepository.existsById(id)) {
            return false;
        }

        // Impede excluir quem criou projetos
        if (projetoRepository.existsByUsuario_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "O usuário possui projetos e não pode ser excluído");
        }

        // Impede excluir quem participa de projetos
        if (participacaoRepository.existsByUsuario_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "O usuário possui participações e não pode ser excluído");
        }

        usuarioRepository.deleteById(id);

        return true;
    }

}
