package com.mutua.backend.dto;

import com.mutua.backend.model.Tarefa.Estado;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public final class TarefaRequests {
    private TarefaRequests() {}

    public record Dados(@NotBlank @Size(max = 150) String titulo,
                        @NotBlank @Size(max = 1000) String descricao,
                        @Positive Integer idResponsavel, @NotNull Estado estado, LocalDate prazo) {}

    public record AtualizarEstado(@NotNull Estado estado) {}
    public record Vinculo(@Positive Integer idContribuicao) {}
}
