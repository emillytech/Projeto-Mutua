
package com.mutua.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

@Entity
@Table(name = "PARTICIPACAO")
public class Participacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idUSUARIO", nullable = false)
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idPROJETO", nullable = false)
    private Projeto projeto;

    @Size(max = 100)
    @Column(name = "papel", length = 100)
    private String papel;

    @Size(max = 300)
    @Column(name = "descricaoPapel", length = 300)
    private String descricaoPapel;

    @NotBlank(message = "O status é obrigatório")
    @Size(max = 20)
    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @Column(name = "dataConvite", nullable = false)
    private LocalDateTime dataConvite;

    @Column(name = "dataResposta")
    private LocalDateTime dataResposta;

    // Construtor vazio
    public Participacao() {
    }

    // Getter do ID
    public Integer getId() {
        return id;
    }

    public String getPapel() {
        return papel;
    }

    public void setPapel(String papel) {
        this.papel = papel;
    }

    public String getDescricaoPapel() {
        return descricaoPapel;
    }

    public void setDescricaoPapel(String descricaoPapel) {
        this.descricaoPapel = descricaoPapel;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getDataConvite() {
        return dataConvite;
    }

    public void setDataConvite(LocalDateTime dataConvite) {
        this.dataConvite = dataConvite;
    }

    public LocalDateTime getDataResposta() {
        return dataResposta;
    }

    public void setDataResposta(LocalDateTime dataResposta) {
        this.dataResposta = dataResposta;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public Projeto getProjeto() {
        return projeto;
    }

    public void setProjeto(Projeto projeto) {
        this.projeto = projeto;
    }

    


}

