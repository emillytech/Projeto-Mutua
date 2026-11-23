
package com.mutua.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "VALIDACAO")
public class Validacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idCONTRIBUICAO", nullable = false)
    private Contribuicao contribuicao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idUSUARIO", nullable = false)
    private Usuario usuario;

    @Column(name = "revisaoContribuicao", nullable = false)
    private Integer revisaoContribuicao;

    @Column(name = "dataValidacao", nullable = false)
    private LocalDateTime dataValidacao;

    @Column(name = "revogadaEm")
    private LocalDateTime revogadaEm;

    public Validacao() {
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

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public Integer getRevisaoContribuicao() {
        return revisaoContribuicao;
    }

    public void setRevisaoContribuicao(Integer revisaoContribuicao) {
        this.revisaoContribuicao = revisaoContribuicao;
    }

    public LocalDateTime getDataValidacao() {
        return dataValidacao;
    }

    public void setDataValidacao(LocalDateTime dataValidacao) {
        this.dataValidacao = dataValidacao;
    }

    public LocalDateTime getRevogadaEm() {
        return revogadaEm;
    }

    public void setRevogadaEm(LocalDateTime revogadaEm) {
        this.revogadaEm = revogadaEm;
    }

}
