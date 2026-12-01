
package com.mutua.backend.repository;

import com.mutua.backend.model.Evidencia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

import java.util.List;

public interface EvidenciaRepository
        extends JpaRepository<Evidencia, Integer> {

    @Query("select item.contribuicao.participacao.projeto.id from Evidencia item where item.id = :id")
    Optional<Integer> buscarIdProjeto(@Param("id") Integer id);

    List<Evidencia> findByContribuicao_Id(Integer idContribuicao);

    boolean existsByContribuicao_Id(Integer idContribuicao);

    boolean existsByContribuicao_IdAndExcluidaEmIsNull(
            Integer idContribuicao);

    boolean existsByContribuicao_IdAndIdNotAndExcluidaEmIsNull(Integer idContribuicao, Integer id);

    List<Evidencia> findByContribuicao_ExcluidaEmIsNull();

    Optional<Evidencia> findByIdAndContribuicao_ExcluidaEmIsNull(Integer id);

    List<Evidencia> findByExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull();

    Optional<Evidencia> findByIdAndExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull(Integer id);

}
