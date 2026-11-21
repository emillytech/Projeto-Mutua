
package com.mutua.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ContribuicaoCadastroRequest(

    @NotNull(message = "A participação é obrigatória")
    Integer idParticipacao,

    @NotBlank(message = "O título é obrigatório")
    @Size(max = 150, message = "O título deve ter no máximo 150 caracteres")
    String titulo,

    @Size(max = 1500, message = "A descrição deve ter no máximo 1500 caracteres")
    String descricao,

    @Size(max = 500, message = "As tecnologias devem ter no máximo 500 caracteres")
    String tecnologias

) {}
