package com.mutua.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public final class Oportunidades {
    private Oportunidades() {}

    public enum Modalidade { REMOTA, PRESENCIAL, HIBRIDA }
    public enum Situacao { PENDENTE, ACEITA, RECUSADA, CANCELADA }

    public record Publicacao(
            @NotBlank @Size(max = 100) String funcao,
            @NotBlank @Size(max = 1000) String descricao,
            @NotBlank @Size(max = 300) String tecnologias,
            @NotBlank @Size(max = 100) String area,
            @NotNull @Positive Integer quantidade,
            @NotNull Modalidade modalidade,
            @NotBlank @Size(max = 500) String condicoes,
            @NotNull Boolean remunerada) {}

    public record Inscricao(@NotBlank @Size(max = 500) String motivacao) {}
    public record Decisao(@NotNull Boolean aceitar) {}

    public record Vaga(int id, int idProjeto, int idCriador, String criador,
            String projeto, String objetivo, String funcao, String descricao,
            String tecnologias, String area, int quantidade, Modalidade modalidade,
            String condicoes, boolean remunerada, boolean aberta, int disponiveis,
            String statusProjeto) {}

    public record Candidatura(int id, int idVaga, int idProjeto, int idUsuario, String candidato,
            String projeto, String funcao, String motivacao, Situacao situacao) {}
}
