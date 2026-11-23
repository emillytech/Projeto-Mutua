
package com.mutua.backend.controller;

import com.mutua.backend.dto.ValidacaoCadastroRequest;
import com.mutua.backend.dto.ValidacaoResponse;
import com.mutua.backend.service.ValidacaoService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import com.mutua.backend.dto.ValidacaoRevogacaoRequest;

@RestController
@RequestMapping("/validacoes")
public class ValidacaoController {

    private final ValidacaoService validacaoService;

    public ValidacaoController(ValidacaoService validacaoService) {
        this.validacaoService = validacaoService;
    }

    @PostMapping
    public ResponseEntity<ValidacaoResponse> cadastrar(
            @Valid @RequestBody ValidacaoCadastroRequest dados) {

        ValidacaoResponse validacao = validacaoService.cadastrar(dados);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(validacao);
    }

    @GetMapping
    public List<ValidacaoResponse> listarTodos() {

        return validacaoService.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ValidacaoResponse> buscarPorId(
            @PathVariable Integer id) {

        return ResponseEntity.of(
                validacaoService.buscarPorId(id));
    }

    @GetMapping("/contribuicao/{idContribuicao}")
    public List<ValidacaoResponse> listarPorContribuicao(
            @PathVariable Integer idContribuicao) {

        return validacaoService.listarPorContribuicao(idContribuicao);
    }

    @PatchMapping("/{id}/revogacao")
    public ResponseEntity<ValidacaoResponse> revogar(
            @PathVariable Integer id,
            @Valid @RequestBody ValidacaoRevogacaoRequest dados) {

        return ResponseEntity.of(
                validacaoService.revogar(id, dados.idUsuario()));
    }

    @GetMapping("/contribuicao/{idContribuicao}/ativas/contagem")
    public ResponseEntity<Long> contarValidacoesAtivas(
            @PathVariable Integer idContribuicao) {

        long total = validacaoService.contarValidacoesAtivas(idContribuicao);

        return ResponseEntity.ok(total);
    }

}
