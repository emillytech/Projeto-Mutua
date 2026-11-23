
package com.mutua.backend.dto;

import jakarta.validation.constraints.NotNull;

public record ValidacaoRevogacaoRequest(

    @NotNull(message = "O usuário solicitante é obrigatório")
    Integer idUsuario

) {}
