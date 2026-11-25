package com.mutua.backend.repository;

import com.mutua.backend.model.Projeto;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface ProjetoRepository extends JpaRepository<Projeto, Integer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select item from Projeto item where item.id = :id")
    Optional<Projeto> buscarParaAlteracao(@Param("id") Integer id);

 boolean existsByUsuario_Id(Integer idUsuario);

}