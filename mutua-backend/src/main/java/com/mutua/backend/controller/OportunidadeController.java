package com.mutua.backend.controller;

import com.mutua.backend.dto.Oportunidades.*;
import com.mutua.backend.service.OportunidadeService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/oportunidades")
public class OportunidadeController {
    private final OportunidadeService oportunidades;

    public OportunidadeController(OportunidadeService oportunidades) {
        this.oportunidades = oportunidades;
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ProblemDetail tratar(ResponseStatusException erro) {
        return erro.getBody();
    }

    @GetMapping
    public List<Vaga> explorar() {
        return oportunidades.explorar();
    }

    @GetMapping("/{vaga}")
    public Vaga detalhe(@PathVariable int vaga) {
        return oportunidades.detalhe(vaga);
    }

    @GetMapping("/projetos/{projeto}")
    public List<Vaga> gerenciar(@PathVariable int projeto, @RequestParam int idSolicitante) {
        return oportunidades.gerenciar(projeto, idSolicitante);
    }

    @PostMapping("/projetos/{projeto}")
    @ResponseStatus(HttpStatus.CREATED)
    public Vaga publicar(@PathVariable int projeto, @RequestParam int idSolicitante,
            @Valid @RequestBody Publicacao dados) {
        return oportunidades.publicar(projeto, idSolicitante, dados);
    }

    @PatchMapping("/{vaga}/encerramento")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void encerrar(@PathVariable int vaga, @RequestParam int idSolicitante) {
        oportunidades.encerrar(vaga, idSolicitante);
    }

    @GetMapping("/minhas-candidaturas")
    public List<Candidatura> minhas(@RequestParam int idSolicitante) {
        return oportunidades.minhas(idSolicitante);
    }

    @GetMapping("/{vaga}/candidaturas")
    public List<Candidatura> recebidas(@PathVariable int vaga, @RequestParam int idSolicitante) {
        return oportunidades.recebidas(vaga, idSolicitante);
    }

    @PostMapping("/{vaga}/candidaturas")
    @ResponseStatus(HttpStatus.CREATED)
    public Candidatura candidatar(@PathVariable int vaga, @RequestParam int idSolicitante,
            @Valid @RequestBody Inscricao dados) {
        return oportunidades.candidatar(vaga, idSolicitante, dados);
    }

    @PatchMapping("/{vaga}/candidaturas/{id}/decisao")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void decidir(@PathVariable int vaga, @PathVariable int id, @RequestParam int idSolicitante,
            @Valid @RequestBody Decisao dados) {
        oportunidades.decidir(vaga, id, idSolicitante, dados.aceitar());
    }

    @PatchMapping("/{vaga}/candidaturas/{id}/cancelamento")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancelar(@PathVariable int vaga, @PathVariable int id, @RequestParam int idSolicitante) {
        oportunidades.cancelar(vaga, id, idSolicitante);
    }
}
