
package com.mutua.backend.controller;

import com.mutua.backend.service.ProjetoService;
import org.springframework.web.bind.annotation.*;
import com.mutua.backend.dto.ProjetoCadastroRequest;
import com.mutua.backend.dto.ProjetoResponse;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import com.mutua.backend.dto.ProjetoAtualizacaoRequest;

import java.util.List;

@RestController
@RequestMapping("/projetos")
public class ProjetoController {

    private final ProjetoService projetoService;

    public ProjetoController(ProjetoService projetoService) {
        this.projetoService = projetoService;
    }

    @GetMapping
    public List<ProjetoResponse> listarTodos() {
        return projetoService.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjetoResponse> buscarPorId(@PathVariable Integer id) {
        return ResponseEntity.of(projetoService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjetoResponse> atualizar(
        @PathVariable Integer id,
        @Valid @RequestBody ProjetoAtualizacaoRequest dados) {

        return ResponseEntity.of(projetoService.atualizar(id, dados));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {

        boolean excluido = projetoService.excluir(id);

        if (!excluido) {
            return ResponseEntity.notFound().build();

        }

        return ResponseEntity.noContent().build();
    }




    @PostMapping 
    @ResponseStatus(HttpStatus.CREATED)
    public ProjetoResponse cadastrar(
        @Valid @RequestBody ProjetoCadastroRequest dados) {
            
        return projetoService.cadastrar(dados);
    }
}
