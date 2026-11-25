
package com.mutua.backend.repository;

import com.mutua.backend.model.Validacao;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

import java.util.List;

public interface ValidacaoRepository
        extends JpaRepository<Validacao, Integer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select item from Validacao item where item.id = :id")
    Optional<Validacao> buscarParaAlteracao(@Param("id") Integer id);

    List<Validacao> findByContribuicao_Id(Integer idContribuicao);

    boolean existsByUsuario_IdAndContribuicao_Participacao_Projeto_Id(Integer idUsuario, Integer idProjeto);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Validacao> findByContribuicao_IdAndUsuario_IdAndRevisaoContribuicao(
            Integer idContribuicao,
            Integer idUsuario,
            Integer revisaoContribuicao);

    long countByContribuicao_IdAndRevisaoContribuicaoAndRevogadaEmIsNull(
            Integer idContribuicao,
            Integer revisaoContribuicao);

}
