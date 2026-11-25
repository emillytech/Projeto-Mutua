package com.mutua.backend.dto;

import com.mutua.backend.model.Usuario;

import java.util.List;

public record PessoaResumo(Integer id, String nome, String tituloProfissional,
                           String areaInteresse, String habilidades, List<String> tecnologiasUsadas) {
    public PessoaResumo(Usuario usuario, List<String> tecnologiasUsadas) {
        this(usuario.getId(), usuario.getNome(), usuario.getTituloProfissional(),
                usuario.getAreaInteresse(), usuario.getHabilidades(), tecnologiasUsadas);
    }
}
