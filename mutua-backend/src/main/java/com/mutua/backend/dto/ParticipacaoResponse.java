
package com.mutua.backend.dto;

import java.time.LocalDateTime;

public record ParticipacaoResponse(
    Integer id,
    Integer idUsuario,
    Integer idProjeto,
    String papel,
    String descricaoPapel,
    String status,
    LocalDateTime dataConvite,
    LocalDateTime dataResposta
) {
}
