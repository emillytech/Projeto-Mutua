
package com.mutua.backend.dto;

import jakarta.validation.constraints.NotNull;

public record ValidacaoCadastroRequest(

    @NotNull(message = "A contribuição é obrigatória")
    Integer idContribuicao,

    @NotNull(message = "O usuário validador é obrigatório")
    Integer idUsuario

) {}
