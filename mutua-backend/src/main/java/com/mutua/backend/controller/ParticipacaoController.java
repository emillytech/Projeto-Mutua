
package com.mutua.backend.controller;

import com.mutua.backend.dto.ParticipacaoCadastroRequest;
import com.mutua.backend.dto.ParticipacaoResponse;
import com.mutua.backend.service.ParticipacaoService;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import com.mutua.backend.dto.ParticipacaoRespostaRequest;
import com.mutua.backend.dto.ParticipacaoAtualizacaoRequest;

@RestController
@RequestMapping("/participacoes")
public class ParticipacaoController {

    private final ParticipacaoService participacaoService;

    public ParticipacaoController(ParticipacaoService participacaoService) {
        this.participacaoService = participacaoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ParticipacaoResponse cadastrar(
           @Valid @RequestBody ParticipacaoCadastroRequest dados) {

        return participacaoService.cadastrar(dados);
    }

    @GetMapping
    public List<ParticipacaoResponse> listarTodos() {
        return participacaoService.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ParticipacaoResponse> buscarPorId(
           @PathVariable Integer id) {

        return ResponseEntity.of(
            participacaoService.buscarPorId(id)
        );
    }

    @PatchMapping("/{id}/resposta")
    public ResponseEntity<ParticipacaoResponse> responderConvite(
           @PathVariable Integer id,
           @Valid @RequestBody ParticipacaoRespostaRequest dados) {

        return ResponseEntity.ok(
            participacaoService.responderConvite(id, dados)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<ParticipacaoResponse> atualizar(
           @PathVariable Integer id,
           @Valid @RequestBody ParticipacaoAtualizacaoRequest dados) {

        return ResponseEntity.of(
            participacaoService.atualizar(id, dados)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {

        boolean excluido = participacaoService.excluir(id);

        if (!excluido) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }



}
