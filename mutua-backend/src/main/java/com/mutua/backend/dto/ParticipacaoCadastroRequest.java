
package com.mutua.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ParticipacaoCadastroRequest(

    @NotNull(message = "O usuário é obrigatório")
    Integer idUsuario,

    @NotNull(message = "O projeto é obrigatório")
    Integer idProjeto,

    @Size(max = 100)
    String papel,

    @Size(max = 300)
    String descricaoPapel

) {}

