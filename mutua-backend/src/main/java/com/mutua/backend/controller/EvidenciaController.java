
package com.mutua.backend.controller;

import com.mutua.backend.dto.EvidenciaCadastroRequest;
import com.mutua.backend.dto.EvidenciaResponse;
import com.mutua.backend.service.EvidenciaService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import com.mutua.backend.dto.EvidenciaAtualizacaoRequest;

@RestController
@RequestMapping("/evidencias")
public class EvidenciaController {

    private final EvidenciaService evidenciaService;

    public EvidenciaController(EvidenciaService evidenciaService) {
        this.evidenciaService = evidenciaService;
    }

    @ExceptionHandler(EvidenciaService.TipoInvalidoException.class)
    public ProblemDetail tratarTipoInvalido(EvidenciaService.TipoInvalidoException erro) {
        return erro.getBody();
    }

    @PostMapping
    public ResponseEntity<EvidenciaResponse> cadastrar(
            @Valid @RequestBody EvidenciaCadastroRequest dados,
            @RequestParam Integer idUsuario) {

        EvidenciaResponse evidencia = evidenciaService.cadastrar(dados, idUsuario);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(evidencia);
    }

    @GetMapping
    public List<EvidenciaResponse> listarTodos() {

        return evidenciaService.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<EvidenciaResponse> buscarPorId(
            @PathVariable Integer id) {

        return ResponseEntity.of(
                evidenciaService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EvidenciaResponse> atualizar(
            @PathVariable Integer id,
            @Valid @RequestBody EvidenciaAtualizacaoRequest dados,
            @RequestParam Integer idUsuario) {

        return ResponseEntity.of(
                evidenciaService.atualizar(id, dados, idUsuario));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Integer id,
            @RequestParam Integer idUsuario) {

        boolean excluida = evidenciaService.excluir(id, idUsuario);

        if (!excluida) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

}
