
package com.mutua.backend.service;

import com.mutua.backend.model.Usuario;
import com.mutua.backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    
    public Usuario cadastrar(Usuario usuario) {
        
        if (usuarioRepository.existsByEmail(usuario.getEmail())) {
            throw new ResponseStatusException(
                 HttpStatus.CONFLICT,
                 "E-mail já cadastrado"
                );
        }
        return usuarioRepository.save(usuario);
    }

    public Optional<Usuario> buscarPorId(Integer id) {
        return usuarioRepository.findById(id);
    }

    
    public Optional<Usuario> atualizar(Integer id, Usuario dados) {
        return usuarioRepository.findById(id).map(usuario -> {
            
            if (usuarioRepository.existsByEmailAndIdNot(dados.getEmail(), id)) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "E-mail já cadastrado por outro usuário"
                );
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

    public boolean excluir(Integer id) {
        if (!usuarioRepository.existsById(id)) {
            return false;
        }
        usuarioRepository.deleteById(id);
        return true;
}


}
