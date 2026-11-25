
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

    String EXPERIENCIA_VISIVEL = """
            participacao.status = 'ACEITA' and projeto.status in ('EM_ANDAMENTO', 'CONCLUIDO')
            """;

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

    @Query("""
            select participacao from Participacao participacao join fetch participacao.projeto projeto
            where participacao.usuario.id = :usuario and
            """ + EXPERIENCIA_VISIVEL + """
            order by projeto.titulo, projeto.id
            """)
    List<Participacao> buscarExperienciasVisitaveis(@Param("usuario") Integer usuario);

    @Query("""
            select participacao from Participacao participacao join fetch participacao.projeto projeto
            where participacao.id = :id and
            """ + EXPERIENCIA_VISIVEL)
    Optional<Participacao> buscarExperienciaVisitavel(@Param("id") Integer id);

    boolean existsByUsuario_Id(Integer idUsuario);

}
