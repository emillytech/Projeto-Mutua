package com.mutua.backend.dto;

import com.mutua.backend.model.Usuario;

public record UsuarioPublico(
        Integer id,
        String nome,
        String tituloProfissional,
        String bio,
        String areaInteresse,
        String habilidades,
        String cidade,
        String estado) {

    public UsuarioPublico(Usuario usuario) {
        this(usuario.getId(), usuario.getNome(), usuario.getTituloProfissional(), usuario.getBio(),
                usuario.getAreaInteresse(), usuario.getHabilidades(), usuario.getCidade(), usuario.getEstado());
    }
}
