
package com.mutua.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "evidencia")
public class Evidencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idCONTRIBUICAO", nullable = false)
    private Contribuicao contribuicao;

    @Column(name = "tipo", length = 30, nullable = false)
    private String tipo;

    @Column(name = "titulo", length = 150, nullable = false)
    private String titulo;

    @Column(name = "url", length = 1000, nullable = false)
    private String url;

    @Column(name = "descricao", length = 300)
    private String descricao;

    @Column(name = "excluidaEm")
    private LocalDateTime excluidaEm;

    public Evidencia() {
    }

    public Integer getId() {
        return id;
    }

    public Contribuicao getContribuicao() {
        return contribuicao;
    }

    public void setContribuicao(Contribuicao contribuicao) {
        this.contribuicao = contribuicao;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }
    
    public LocalDateTime getExcluidaEm() {
        return excluidaEm;
    }

    public void setExcluidaEm(LocalDateTime excluidaEm) {
        this.excluidaEm = excluidaEm;
    }


}
