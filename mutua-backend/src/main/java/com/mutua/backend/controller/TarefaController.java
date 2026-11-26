package com.mutua.backend.controller;

import com.mutua.backend.dto.TarefaRequests.AtualizarEstado;
import com.mutua.backend.dto.TarefaRequests.Dados;
import com.mutua.backend.dto.TarefaRequests.Vinculo;
import com.mutua.backend.model.Tarefa;
import com.mutua.backend.service.TarefaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/projetos/{projeto}/tarefas")
public class TarefaController {
    private final TarefaService tarefas;

    public TarefaController(TarefaService tarefas) {
        this.tarefas = tarefas;
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ProblemDetail tratar(ResponseStatusException erro) {
        return erro.getBody();
    }

    @GetMapping
    public List<Tarefa> listar(@PathVariable int projeto, @RequestParam int idSolicitante) {
        return tarefas.listar(projeto, idSolicitante);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Tarefa criar(@PathVariable int projeto, @RequestParam int idSolicitante, @Valid @RequestBody Dados dados) {
        return tarefas.criar(projeto, idSolicitante, dados);
    }

    @PutMapping("/{id}")
    public Tarefa editar(@PathVariable int projeto, @PathVariable int id, @RequestParam int idSolicitante,
                         @Valid @RequestBody Dados dados) {
        return tarefas.editar(projeto, id, idSolicitante, dados);
    }

    @PatchMapping("/{id}/estado")
    public Tarefa alterarEstado(@PathVariable int projeto, @PathVariable int id, @RequestParam int idSolicitante,
                                @Valid @RequestBody AtualizarEstado dados) {
        return tarefas.alterarEstado(projeto, id, idSolicitante, dados.estado());
    }

    @PatchMapping("/{id}/contribuicao")
    public Tarefa vincular(@PathVariable int projeto, @PathVariable int id, @RequestParam int idSolicitante,
                           @Valid @RequestBody Vinculo dados) {
        return tarefas.vincular(projeto, id, idSolicitante, dados.idContribuicao());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable int projeto, @PathVariable int id, @RequestParam int idSolicitante) {
        tarefas.excluir(projeto, id, idSolicitante);
    }
}
