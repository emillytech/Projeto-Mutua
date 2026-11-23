
package com.mutua.backend.repository;

import com.mutua.backend.model.Validacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ValidacaoRepository
        extends JpaRepository<Validacao, Integer> {

    List<Validacao> findByContribuicao_Id(Integer idContribuicao);

    boolean existsByContribuicao_IdAndUsuario_IdAndRevisaoContribuicao(
            Integer idContribuicao,
            Integer idUsuario,
            Integer revisaoContribuicao);

    long countByContribuicao_IdAndRevisaoContribuicaoAndRevogadaEmIsNull(
            Integer idContribuicao,
            Integer revisaoContribuicao);

}
