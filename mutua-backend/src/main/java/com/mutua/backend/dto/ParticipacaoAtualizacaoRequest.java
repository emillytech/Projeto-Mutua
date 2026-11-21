
package com.mutua.backend.dto;

import jakarta.validation.constraints.Size;

public record ParticipacaoAtualizacaoRequest(

    @Size(max = 100, message = "O papel deve ter no máximo 100 caracteres")
    String papel,

    @Size(max = 300, message = "A descrição deve ter no máximo 300 caracteres")
    String descricaoPapel

) {}
