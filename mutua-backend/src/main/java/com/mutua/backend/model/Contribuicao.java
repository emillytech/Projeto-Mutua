
package com.mutua.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "CONTRIBUICAO")
public class Contribuicao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idPARTICIPACAO", nullable = false)
    private Participacao participacao;

    @Column(name = "titulo", length = 150)
    private String titulo;

    @Column(name = "descricao", length = 1500)
    private String descricao;

    @Column(name = "tecnologias", length = 500)
    private String tecnologias;

    @Column(name = "situacao", length = 20, nullable = false)
    private String situacao;

    @Column(name = "revisao", nullable = false)
    private Integer revisao;

    @Column(name = "dataCriacao", nullable = false)
    private LocalDateTime dataCriacao;

    @Column(name = "dataAtualizacao", nullable = false)
    private LocalDateTime dataAtualizacao;

    @Column(name = "excluidaEm")
    private LocalDateTime excluidaEm;

    public Contribuicao() {
    }

    public Integer getId() {
        return id;
    }

    public Participacao getParticipacao() {
        return participacao;
    }

    public void setParticipacao(Participacao participacao) {
        this.participacao = participacao;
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

    public String getTecnologias() {
        return tecnologias;
    }

    public void setTecnologias(String tecnologias) {
        this.tecnologias = tecnologias;
    }

    public String getSituacao() {
        return situacao;
    }

    public void setSituacao(String situacao) {
        this.situacao = situacao;
    }

    public Integer getRevisao() {
        return revisao;
    }

    public void setRevisao(Integer revisao) {
        this.revisao = revisao;
    }

    public LocalDateTime getDataCriacao() {
        return dataCriacao;
    }

    public void setDataCriacao(LocalDateTime dataCriacao) {
        this.dataCriacao = dataCriacao;
    }

    public LocalDateTime getDataAtualizacao() {
        return dataAtualizacao;
    }

    public void setDataAtualizacao(LocalDateTime dataAtualizacao) {
        this.dataAtualizacao = dataAtualizacao;
    }

    public LocalDateTime getExcluidaEm() {
        return excluidaEm;
    }

    public void setExcluidaEm(LocalDateTime excluidaEm) {
        this.excluidaEm = excluidaEm;
    }

}
