package com.mutua.backend.dto;

import java.util.List;

public record PerfilVisitavel(PessoaResumo pessoa, String bio, String cidade, String estado,
                             List<Experiencia> experiencias, List<ProjetoElegivel> projetosParaConvite) {
    public record Experiencia(Integer idParticipacao, Integer idProjeto, String titulo, String papel) {}
    public record ProjetoElegivel(Integer id, String titulo) {}
}
