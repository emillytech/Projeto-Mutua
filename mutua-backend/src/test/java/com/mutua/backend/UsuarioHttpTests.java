package com.mutua.backend;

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
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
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

    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new UsuarioController(
            new UsuarioService(usuarios, projetos, participacoes, mock(ContribuicaoRepository.class))))
            .build();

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
                .andExpect(jsonPath("$.email").value("nova@example.test"));

        verify(usuarios).save(any(Usuario.class));
    }

    @Test
    void listagemEConsultaContinuamDisponiveis() throws Exception {
        Usuario usuario = usuarioExistente();
        when(usuarios.findAll()).thenReturn(List.of(usuario));
        when(usuarios.findById(1)).thenReturn(Optional.of(usuario));

        mvc.perform(get("/usuarios"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1));

        mvc.perform(get("/usuarios/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("pessoa@example.test"));
    }

    @Test
    void atualizacaoContinuaDisponivel() throws Exception {
        Usuario usuario = usuarioExistente();
        when(usuarios.findById(1)).thenReturn(Optional.of(usuario));
        when(usuarios.save(usuario)).thenReturn(usuario);

        mvc.perform(put("/usuarios/1")
                        .param("idUsuario", "1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nome":"Perfil atualizado","email":"pessoa@example.test","habilidades":"Java"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Perfil atualizado"))
                .andExpect(jsonPath("$.habilidades").value("Java"));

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
