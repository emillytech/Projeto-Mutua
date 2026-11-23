
package com.mutua.backend.repository;

import com.mutua.backend.model.Evidencia;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

import java.util.List;

public interface EvidenciaRepository
        extends JpaRepository<Evidencia, Integer> {

    List<Evidencia> findByContribuicao_Id(Integer idContribuicao);

    boolean existsByContribuicao_Id(Integer idContribuicao);

    boolean existsByContribuicao_IdAndExcluidaEmIsNull(
            Integer idContribuicao);

    List<Evidencia> findByContribuicao_ExcluidaEmIsNull();

    Optional<Evidencia> findByIdAndContribuicao_ExcluidaEmIsNull(Integer id);

    List<Evidencia> findByExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull();

    Optional<Evidencia> findByIdAndExcluidaEmIsNullAndContribuicao_ExcluidaEmIsNull(Integer id);

}
