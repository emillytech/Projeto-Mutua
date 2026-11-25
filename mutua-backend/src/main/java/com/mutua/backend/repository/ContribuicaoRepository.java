
package com.mutua.backend.repository;

import com.mutua.backend.model.Contribuicao;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ContribuicaoRepository
        extends JpaRepository<Contribuicao, Integer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select item from Contribuicao item where item.id = :id and item.excluidaEm is null")
    Optional<Contribuicao> buscarAtivaParaAlteracao(@Param("id") Integer id);

    @Query("select item.participacao.projeto.id from Contribuicao item where item.id = :id")
    Optional<Integer> buscarIdProjeto(@Param("id") Integer id);

    List<Contribuicao> findByExcluidaEmIsNull();

    @Query("""
            select participacao.usuario.id as usuarioId, item.tecnologias as valor
            from Contribuicao item join item.participacao participacao join participacao.projeto projeto
            where item.situacao = 'SUBMETIDA' and item.excluidaEm is null
              and item.tecnologias is not null
              and (:usuario is null or participacao.usuario.id = :usuario)
              and
            """ + ParticipacaoRepository.EXPERIENCIA_VISIVEL)
    List<TecnologiaVisitavel> buscarTecnologiasVisitaveis(@Param("usuario") Integer usuario);

    interface TecnologiaVisitavel {
        Integer getUsuarioId();
        String getValor();
    }

    Optional<Contribuicao> findByIdAndExcluidaEmIsNull(Integer id);

    boolean existsByParticipacao_Id(Integer idParticipacao);
}
