
package com.mutua.backend.dto;

import java.time.LocalDateTime;

public record ContribuicaoResponse(
    Integer id,
    Integer idParticipacao,
    String titulo,
    String descricao,
    String tecnologias,
    String situacao,
    Integer revisao,
    LocalDateTime dataCriacao,
    LocalDateTime dataAtualizacao
) {}
