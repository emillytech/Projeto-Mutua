package com.mutua.backend;

import com.mutua.backend.controller.PessoaController;
import com.mutua.backend.controller.UsuarioController;
import com.mutua.backend.model.Usuario;
import com.mutua.backend.repository.ContribuicaoRepository;
import com.mutua.backend.repository.ParticipacaoRepository;
import com.mutua.backend.repository.ProjetoRepository;
import com.mutua.backend.repository.UsuarioRepository;
import com.mutua.backend.service.UsuarioService;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UsuarioHttpTests {
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final ProjetoRepository projetos = mock(ProjetoRepository.class);
    private final ParticipacaoRepository participacoes = mock(ParticipacaoRepository.class);

    private final UsuarioService servico = new UsuarioService(
            usuarios, projetos, participacoes, mock(ContribuicaoRepository.class));
    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(
            new UsuarioController(servico), new PessoaController(servico)).build();

    @Test
    void exclusaoRetorna405SemAcessarRepositorios() throws Exception {
        when(usuarios.findById(1)).thenReturn(Optional.of(usuarioExistente()));

        mvc.perform(delete("/usuarios/1"))
                .andExpect(status().isMethodNotAllowed());

        verifyNoInteractions(usuarios, projetos, participacoes);

        mvc.perform(get("/usuarios/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.nome").value("Pessoa de teste"));
    }

    @Test
    void cadastroContinuaDisponivel() throws Exception {
        when(usuarios.save(any(Usuario.class))).thenAnswer(invocacao -> {
            Usuario usuario = invocacao.getArgument(0);
            ReflectionTestUtils.setField(usuario, "id", 2);
            return usuario;
        });

        mvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nome":"Nova pessoa","email":"nova@example.test"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.email").doesNotHaveJsonPath());

        verify(usuarios).save(any(Usuario.class));
    }

    @Test
    void listagemEConsultaPublicasPreservamPerfilSemEmail() throws Exception {
        Usuario usuario = usuarioExistente();
        usuario.setTituloProfissional("Desenvolvedora");
        when(usuarios.findAll()).thenReturn(List.of(usuario));
        when(usuarios.findAll(any(Sort.class))).thenReturn(List.of(usuario));
        when(usuarios.findById(1)).thenReturn(Optional.of(usuario));

        mvc.perform(get("/usuarios"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].email").doesNotHaveJsonPath());

        mvc.perform(get("/usuarios/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tituloProfissional").value("Desenvolvedora"))
                .andExpect(jsonPath("$.email").doesNotHaveJsonPath());

        mvc.perform(get("/pessoas/nomes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("Pessoa de teste"))
                .andExpect(jsonPath("$[0].email").doesNotHaveJsonPath());

        mvc.perform(get("/pessoas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email").doesNotHaveJsonPath());

        mvc.perform(get("/pessoas/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pessoa.tituloProfissional").value("Desenvolvedora"))
                .andExpect(jsonPath("$.pessoa.email").doesNotHaveJsonPath());
    }

    @ParameterizedTest
    @ValueSource(strings = {"", ",\"email\":\"\""})
    void edicaoComEmailOmitidoOuVazioPreservaEnderecoCadastrado(String campoEmail) throws Exception {
        Usuario usuario = usuarioExistente();
        when(usuarios.findById(1)).thenReturn(Optional.of(usuario));
        when(usuarios.save(usuario)).thenReturn(usuario);

        mvc.perform(put("/usuarios/1").param("idUsuario", "1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Perfil atualizado\",\"habilidades\":\"Java\"" + campoEmail + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Perfil atualizado"))
                .andExpect(jsonPath("$.habilidades").value("Java"))
                .andExpect(jsonPath("$.email").doesNotHaveJsonPath());

        assertEquals("pessoa@example.test", usuario.getEmail());
        verify(usuarios, never()).existsByEmailAndIdNot(any(), any());
    }

    @Test
    void cadastroComEmailDuplicadoContinuaRetornando409() throws Exception {
        when(usuarios.existsByEmail("pessoa@example.test")).thenReturn(true);

        mvc.perform(post("/usuarios").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nome":"Outra pessoa","email":"pessoa@example.test"}
                                """))
                .andExpect(status().isConflict());

        verify(usuarios, never()).save(any());
    }

    @Test
    void alteracaoComEmailDuplicadoRetorna409SemModificarPerfil() throws Exception {
        Usuario usuario = usuarioExistente();
        when(usuarios.findById(1)).thenReturn(Optional.of(usuario));
        when(usuarios.existsByEmailAndIdNot("usado@example.test", 1)).thenReturn(true);

        mvc.perform(put("/usuarios/1").param("idUsuario", "1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nome":"Perfil atualizado","email":"usado@example.test"}
                                """))
                .andExpect(status().isConflict());

        assertEquals("Pessoa de teste", usuario.getNome());
        assertEquals("pessoa@example.test", usuario.getEmail());
        verify(usuarios, never()).save(any());
    }

    @Test
    void atualizacaoAceitaNovoEmailSemDevolveLo() throws Exception {
        Usuario usuario = usuarioExistente();
        when(usuarios.findById(1)).thenReturn(Optional.of(usuario));
        when(usuarios.save(usuario)).thenReturn(usuario);

        mvc.perform(put("/usuarios/1")
                        .param("idUsuario", "1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nome":"Perfil atualizado","email":"novo@example.test","habilidades":"Java"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Perfil atualizado"))
                .andExpect(jsonPath("$.habilidades").value("Java"))
                .andExpect(jsonPath("$.email").doesNotHaveJsonPath());

        assertEquals("novo@example.test", usuario.getEmail());
        verify(usuarios).save(usuario);
    }

    private Usuario usuarioExistente() {
        Usuario usuario = new Usuario();
        ReflectionTestUtils.setField(usuario, "id", 1);
        usuario.setNome("Pessoa de teste");
        usuario.setEmail("pessoa@example.test");
        return usuario;
    }
}
