package com.mutua.backend.model;

import java.time.LocalDate;

public record Tarefa(int id, int idProjeto, Integer idResponsavel, Integer idContribuicao,
                     String titulo, String descricao, Estado estado, LocalDate prazo) {
    public enum Estado { A_FAZER, EM_ANDAMENTO, CONCLUIDA }
}
