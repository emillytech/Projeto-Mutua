
package com.mutua.backend.repository;

import com.mutua.backend.model.Contribuicao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContribuicaoRepository
        extends JpaRepository<Contribuicao, Integer> {

    List<Contribuicao> findByExcluidaEmIsNull();

    Optional<Contribuicao> findByIdAndExcluidaEmIsNull(Integer id);

    boolean existsByParticipacao_Id(Integer idParticipacao);
}
