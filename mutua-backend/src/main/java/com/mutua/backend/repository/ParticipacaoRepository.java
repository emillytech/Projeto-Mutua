
package com.mutua.backend.repository;

import com.mutua.backend.model.Participacao;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import java.util.List;

public interface ParticipacaoRepository extends JpaRepository<Participacao, Integer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select item from Participacao item where item.id = :id")
    Optional<Participacao> buscarParaAlteracao(@Param("id") Integer id);

    boolean existsByUsuario_IdAndProjeto_Id(
       Integer idUsuario,
       Integer idProjeto
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Participacao> findByProjeto_IdAndUsuario_Id(Integer idProjeto, Integer idUsuario);

    @Query("select item.projeto.id from Participacao item where item.id = :id")
    Optional<Integer> buscarIdProjeto(@Param("id") Integer id);

    List<Participacao> findByProjeto_Id(Integer idProjeto);

    boolean existsByUsuario_Id(Integer idUsuario);

}
