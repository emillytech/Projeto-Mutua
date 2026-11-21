
package com.mutua.backend.repository;

import com.mutua.backend.model.Participacao;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ParticipacaoRepository extends JpaRepository<Participacao, Integer> {

    boolean existsByUsuario_IdAndProjeto_Id(
       Integer idUsuario,
       Integer idProjeto
    );

}
