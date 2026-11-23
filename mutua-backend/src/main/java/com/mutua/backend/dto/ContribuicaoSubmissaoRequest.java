
package com.mutua.backend.dto;

import jakarta.validation.constraints.NotNull;

public record ContribuicaoSubmissaoRequest(

        @NotNull(message = "O usuário solicitante é obrigatório")
        Integer idUsuario

) {
}
