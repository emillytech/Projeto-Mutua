
package com.mutua.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ValidacaoCadastroRequest(

    @NotNull(message = "A contribuição é obrigatória")
    Integer idContribuicao,

    @NotNull(message = "O usuário validador é obrigatório")
    Integer idUsuario,

    @NotNull(message = "A revisão visualizada é obrigatória")
    @Positive(message = "A revisão visualizada deve ser positiva")
    Integer revisaoEsperada

) {}
