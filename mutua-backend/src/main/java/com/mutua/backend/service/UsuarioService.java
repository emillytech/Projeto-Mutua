
package com.mutua.backend.service;

import com.mutua.backend.model.Usuario;
import com.mutua.backend.dto.PessoaResumo;
import com.mutua.backend.dto.PerfilVisitavel;
import org.springframework.data.domain.Sort;
import com.mutua.backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import com.mutua.backend.repository.ContribuicaoRepository;
import com.mutua.backend.repository.ContribuicaoRepository.TecnologiaVisitavel;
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
    private final ContribuicaoRepository contribuicaoRepository;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            ProjetoRepository projetoRepository,
            ParticipacaoRepository participacaoRepository,
            ContribuicaoRepository contribuicaoRepository) {

        this.usuarioRepository = usuarioRepository;
        this.projetoRepository = projetoRepository;
        this.participacaoRepository = participacaoRepository;
        this.contribuicaoRepository = contribuicaoRepository;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public List<Usuario> listarPessoasPorNome() {
        return usuarioRepository.findAll(Sort.by("nome", "id"));
    }

    @Transactional(readOnly = true)
    public List<PessoaResumo> listarPessoas() {
        var tecnologiasPorPessoa = contribuicaoRepository.buscarTecnologiasVisitaveis(null).stream()
                .collect(Collectors.groupingBy(TecnologiaVisitavel::getUsuarioId));
        return listarPessoasPorNome().stream()
                .map(usuario -> new PessoaResumo(usuario, tecnologias(
                        tecnologiasPorPessoa.getOrDefault(usuario.getId(), List.of()))))
                .toList();
    }

    private List<String> tecnologias(List<TecnologiaVisitavel> registros) {
        return registros.stream()
                .map(TecnologiaVisitavel::getValor)
                .map(String::strip)
                .filter(valor -> !valor.isEmpty())
                .distinct()
                .sorted()
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<PerfilVisitavel> perfilVisitavel(Integer id, Integer idSolicitante) {
        return usuarioRepository.findById(id).map(usuario -> {
            var experiencias = participacaoRepository.buscarExperienciasVisitaveis(id).stream()
                    .map(item -> new PerfilVisitavel.Experiencia(item.getId(), item.getProjeto().getId(),
                            item.getProjeto().getTitulo(), item.getPapel()))
                    .toList();

            List<PerfilVisitavel.ProjetoElegivel> projetos = List.of();
            if (idSolicitante != null && !id.equals(idSolicitante)) {
                projetos = projetoRepository.buscarElegiveisParaConvite(idSolicitante, id).stream()
                        .map(item -> new PerfilVisitavel.ProjetoElegivel(item.getId(), item.getTitulo()))
                        .toList();
            }

            var tecnologiasUsadas = tecnologias(contribuicaoRepository.buscarTecnologiasVisitaveis(id));
            return new PerfilVisitavel(new PessoaResumo(usuario, tecnologiasUsadas), usuario.getBio(),
                    usuario.getCidade(),
                    usuario.getEstado(), experiencias, projetos);
        });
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
            usuario.setHabilidades(dados.getHabilidades());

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
