
package com.mutua.backend.dto;

import jakarta.validation.constraints.NotNull;

public record ParticipacaoRespostaRequest(

    @NotNull(message = "Informe a resposta ao convite")
    Boolean aceitar

) {}
