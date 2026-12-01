package com.mutua.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UsuarioAtualizacaoRequest(
        @NotBlank @Size(max = 100) String nome,
        @Email @Size(max = 150) String email,
        @Size(max = 100) String tituloProfissional,
        @Size(max = 500) String bio,
        @Size(max = 100) String areaInteresse,
        @Size(max = 300) String habilidades,
        @Size(max = 100) String cidade,
        @Size(max = 2) String estado) {}
