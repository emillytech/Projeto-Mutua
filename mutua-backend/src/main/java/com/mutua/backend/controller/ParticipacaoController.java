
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
           @Valid @RequestBody ParticipacaoCadastroRequest dados,
           @RequestParam Integer idSolicitante) {

        return participacaoService.cadastrar(dados, idSolicitante);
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

    @GetMapping("/{id}/experience-card")
    public ResponseEntity<ParticipacaoResponse> buscarExperienciaVisitavel(@PathVariable Integer id) {
        return ResponseEntity.of(participacaoService.buscarExperienciaVisitavel(id));
    }

    @PatchMapping("/{id}/resposta")
    public ResponseEntity<ParticipacaoResponse> responderConvite(
           @PathVariable Integer id,
           @Valid @RequestBody ParticipacaoRespostaRequest dados,
           @RequestParam Integer idSolicitante) {

        return ResponseEntity.ok(
            participacaoService.responderConvite(id, dados, idSolicitante)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<ParticipacaoResponse> atualizar(
           @PathVariable Integer id,
           @Valid @RequestBody ParticipacaoAtualizacaoRequest dados,
           @RequestParam Integer idSolicitante) {

        return ResponseEntity.of(
            participacaoService.atualizar(id, dados, idSolicitante)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Integer id,
            @RequestParam Integer idSolicitante) {

        boolean excluido = participacaoService.excluir(id, idSolicitante);

        if (!excluido) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }



}
