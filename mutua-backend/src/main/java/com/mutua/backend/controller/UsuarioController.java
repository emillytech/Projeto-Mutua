
package com.mutua.backend.controller;

import com.mutua.backend.dto.UsuarioAtualizacaoRequest;
import com.mutua.backend.dto.UsuarioPublico;
import com.mutua.backend.model.Usuario;
import com.mutua.backend.service.UsuarioService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public List<UsuarioPublico> listarTodos() {
        return usuarioService.listarTodos().stream().map(UsuarioPublico::new).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioPublico cadastrar(@Valid @RequestBody Usuario usuario) {
        return new UsuarioPublico(usuarioService.cadastrar(usuario));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioPublico> buscarPorId(@PathVariable Integer id) {
        return ResponseEntity.of(usuarioService.buscarPorId(id).map(UsuarioPublico::new));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioPublico> atualizar(
            @PathVariable Integer id,
            @RequestParam Integer idUsuario,
            @Valid @RequestBody UsuarioAtualizacaoRequest dados) {

        return ResponseEntity.of(
                usuarioService.atualizar(id, dados, idUsuario).map(UsuarioPublico::new));
    }
}