
package com.mutua.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "USUARIO")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "nome", nullable = false, length = 100)
    @NotBlank(message = "O nome é obrigatório")
    @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres")
    private String nome;

    @Column(name = "email", nullable = false, unique = true, length = 150)
    @NotBlank(message = "O email é obrigatório")
    @Size(max = 150, message = "O e-mail deve ter no máximo 150 caracteres")
    @Email(message = "O email deve ser válido")
    private String email;

    @Column(name = "tituloProfissional", length = 100)
    @Size(max = 100, message = "O título profissional deve ter no máximo 100 caracteres")
    private String tituloProfissional;

    @Column(name = "bio", length = 500)
    @Size(max = 500, message = "A bio deve ter no máximo 500 caracteres")
    private String bio;

    @Column(name = "areaInteresse", length = 100)
    @Size(max = 100, message = "A área de interesse deve ter no máximo 100 caracteres")
    private String areaInteresse;

    @Column(name = "cidade", length = 100)
    @Size(max = 100, message = "A cidade deve ter no máximo 100 caracteres")
    private String cidade;

    @Column(name = "estado", length = 2)
    @Size(max = 2, message = "O estado deve ter no máximo 2 caracteres")
    private String estado;

    @Column(name = "habilidades", length = 300)
    @Size(max = 300, message = "As habilidades devem ter no máximo 300 caracteres")
    private String habilidades;

    public String getHabilidades() {
        return habilidades;
    }

    public void setHabilidades(String habilidades) {
        this.habilidades = habilidades;
    }

    // Construtor vazio
    public Usuario() {
    }

    public Integer getId() {
        return id;
    }

    // Getter do nome
    public String getNome() {
        return nome;
    }

    // Setter do nome
    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getTituloProfissional() {
        return tituloProfissional;
    }

    public void setTituloProfissional(String tituloProfissional) {
        this.tituloProfissional = tituloProfissional;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getAreaInteresse() {
        return areaInteresse;
    }

    public void setAreaInteresse(String areaInteresse) {
        this.areaInteresse = areaInteresse;
    }

    public String getCidade() {
        return cidade;
    }

    public void setCidade(String cidade) {
        this.cidade = cidade;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

}

