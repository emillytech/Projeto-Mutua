
package com.mutua.backend.dto;

import java.time.LocalDate;

public record ProjetoResponse(
    Integer id,
    Integer idUsuario,
    String titulo,
    String descricao,
    String objetivo,
    String contexto,
    String status,
    LocalDate dataInicio,
    LocalDate dataFim
) {
}

