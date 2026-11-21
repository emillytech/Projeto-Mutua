
package com.mutua.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

@Entity
@Table(name = "PROJETO")
public class Projeto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idUSUARIO", nullable = false)
    private Usuario usuario;

    @NotBlank(message = "O título é obrigatório")
    @Size(max = 150)
    @Column(name = "titulo", nullable = false, length = 150)
    private String titulo;

    @NotBlank(message = "A descrição é obrigatória")
    @Size(max = 1000, message = "A descrição não pode ter mais de 1000 caracteres")
    @Column(name = "descricao", nullable = false, length = 1000)
    private String descricao;

    @Size(max = 500, message = "O objetivo não pode ter mais de 500 caracteres")
    @Column(name = "objetivo", length = 500)
    private String objetivo;

    @NotBlank(message = "O contexto é obrigatório")
    @Size(max = 30, message = "O contexto não pode ter mais de 30 caracteres")
    @Column(name = "contexto", nullable = false, length = 30)
    private String contexto;

    @NotBlank(message = "O status é obrigatório")
    @Size(max = 30, message = "O status não pode ter mais de 30 caracteres")
    @Column(name = "status", nullable = false, length = 30)
    private String status;

    @Column(name = "dataInicio")
    private LocalDate dataInicio;

    @Column(name = "dataFim")
    private LocalDate dataFim;

    // Construtor vazio
    public Projeto() {
    }

    // Getter do ID
    public Integer getId() {
        return id;
    }

    // Getter do usuário criador
    public Usuario getUsuario() {
        return usuario;
    }

    // Setter do usuário criador
    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String getObjetivo() {
        return objetivo;
    }

    public void setObjetivo(String objetivo) {
        this.objetivo = objetivo;
    }

    public String getContexto() {
        return contexto;
    }

    public void setContexto(String contexto) {
        this.contexto = contexto;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDate getDataInicio() {
        return dataInicio;
    }

    public void setDataInicio(LocalDate dataInicio) {
        this.dataInicio = dataInicio;
    }

    public LocalDate getDataFim() {
        return dataFim;
    }

    public void setDataFim(LocalDate dataFim) {
        this.dataFim = dataFim;
    }

}
