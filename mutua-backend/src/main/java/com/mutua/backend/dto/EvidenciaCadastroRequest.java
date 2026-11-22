
package com.mutua.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record EvidenciaCadastroRequest(

    @NotNull(message = "A contribuição é obrigatória")
    Integer idContribuicao,

    @NotBlank(message = "O tipo é obrigatório")
    @Size(max = 30, message = "O tipo deve ter no máximo 30 caracteres")
    String tipo,

    @NotBlank(message = "O título é obrigatório")
    @Size(max = 150, message = "O título deve ter no máximo 150 caracteres")
    String titulo,

    @NotBlank(message = "A URL é obrigatória")
    @Size(max = 1000, message = "A URL deve ter no máximo 1000 caracteres")
    String url,

    @Size(max = 300, message = "A descrição deve ter no máximo 300 caracteres")
    String descricao

) {}
