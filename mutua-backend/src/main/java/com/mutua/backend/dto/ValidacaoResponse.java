
package com.mutua.backend.dto;

import java.time.LocalDateTime;

public record ValidacaoResponse(
        Integer id,
        Integer idContribuicao,
        Integer idUsuario,
        Integer revisaoContribuicao,
        LocalDateTime dataValidacao,
        LocalDateTime revogadaEm
) {}
