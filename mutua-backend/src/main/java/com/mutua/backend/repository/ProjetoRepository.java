package com.mutua.backend.repository;

import com.mutua.backend.model.Projeto;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjetoRepository extends JpaRepository<Projeto, Integer> {

 boolean existsByUsuario_Id(Integer idUsuario);

}