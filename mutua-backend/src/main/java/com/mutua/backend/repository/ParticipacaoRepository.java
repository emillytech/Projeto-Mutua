
package com.mutua.backend.repository;

import com.mutua.backend.model.Participacao;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ParticipacaoRepository extends JpaRepository<Participacao, Integer> {

    boolean existsByUsuario_IdAndProjeto_Id(
       Integer idUsuario,
       Integer idProjeto
    );

    List<Participacao> findByProjeto_Id(Integer idProjeto);

    boolean existsByUsuario_Id(Integer idUsuario);

}
