
package com.mutua.backend.dto;

public record EvidenciaResponse(
    Integer id,
    Integer idContribuicao,
    String tipo,
    String titulo,
    String url,
    String descricao
) {}
