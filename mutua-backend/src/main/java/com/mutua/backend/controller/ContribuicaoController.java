
package com.mutua.backend.controller;

import com.mutua.backend.dto.ContribuicaoCadastroRequest;
import com.mutua.backend.dto.ContribuicaoResponse;
import com.mutua.backend.service.ContribuicaoService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import com.mutua.backend.dto.ContribuicaoAtualizacaoRequest;
import com.mutua.backend.dto.ContribuicaoSubmissaoRequest;

@RestController
@RequestMapping("/contribuicoes")
public class ContribuicaoController {

    private final ContribuicaoService contribuicaoService;

    public ContribuicaoController(
            ContribuicaoService contribuicaoService) {

        this.contribuicaoService = contribuicaoService;
    }

    @PostMapping
    public ResponseEntity<ContribuicaoResponse> cadastrar(
            @Valid @RequestBody ContribuicaoCadastroRequest dados,
            @RequestParam Integer idUsuario) {

        ContribuicaoResponse contribuicao = contribuicaoService.cadastrar(dados, idUsuario);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(contribuicao);
    }

    @GetMapping
    public List<ContribuicaoResponse> listarTodos() {

        return contribuicaoService.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContribuicaoResponse> buscarPorId(
            @PathVariable Integer id) {

        return ResponseEntity.of(
                contribuicaoService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContribuicaoResponse> atualizar(
            @PathVariable Integer id,
            @Valid @RequestBody ContribuicaoAtualizacaoRequest dados,
            @RequestParam Integer idUsuario) {

        return ResponseEntity.of(
                contribuicaoService.atualizar(id, dados, idUsuario));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Integer id,
            @RequestParam Integer idUsuario) {

        boolean excluida = contribuicaoService.excluir(id, idUsuario);

        if (!excluida) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/submeter")
    public ResponseEntity<ContribuicaoResponse> submeter(
            @PathVariable Integer id,
            @Valid @RequestBody ContribuicaoSubmissaoRequest dados) {

        return ResponseEntity.of(
                contribuicaoService.submeter(id, dados.idUsuario()));
    }

}
