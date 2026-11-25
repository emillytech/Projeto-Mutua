package com.mutua.backend.controller;

import com.mutua.backend.dto.PerfilVisitavel;
import com.mutua.backend.dto.PessoaResumo;
import com.mutua.backend.service.UsuarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/pessoas")
public class PessoaController {
    private final UsuarioService usuarios;

    public PessoaController(UsuarioService usuarios) {
        this.usuarios = usuarios;
    }

    @GetMapping
    public List<PessoaResumo> listar() {
        return usuarios.listarPessoas();
    }

    @GetMapping("/nomes")
    public List<PessoaNome> nomes() {
        return usuarios.listarPessoasPorNome().stream()
                .map(pessoa -> new PessoaNome(pessoa.getId(), pessoa.getNome()))
                .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<PerfilVisitavel> buscar(
            @PathVariable Integer id, @RequestParam(required = false) Integer idSolicitante) {
        return ResponseEntity.of(usuarios.perfilVisitavel(id, idSolicitante));
    }

    public record PessoaNome(Integer id, String nome) {}
}
