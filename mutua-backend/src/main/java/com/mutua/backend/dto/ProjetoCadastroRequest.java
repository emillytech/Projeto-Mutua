
package com.mutua.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ProjetoCadastroRequest(

    @NotNull(message = "O criador é obrigatório")
    Integer idUsuario,

    @NotBlank(message = "O título é obrigatório")
    @Size(max = 150)
    String titulo,

    @NotBlank(message = "A descrição é obrigatória")
    @Size(max = 1000)
    String descricao,

    @Size(max = 500)
    String objetivo,

    @NotBlank(message = "O contexto é obrigatório")
    @Size(max = 30)
    String contexto,

    @NotBlank(message = "O status é obrigatório")
    @Size(max = 30)
    String status,

    LocalDate dataInicio,

    LocalDate dataFim

) {}
