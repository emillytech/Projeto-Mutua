package com.mutua.backend.repository;

import com.mutua.backend.model.Projeto;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import java.util.List;

public interface ProjetoRepository extends JpaRepository<Projeto, Integer> {

    String VISIVEL_PARA_SOLICITANTE = """
            (projeto.status in ('EM_ANDAMENTO', 'CONCLUIDO')
              or (projeto.status = 'RASCUNHO' and projeto.usuario.id = :idSolicitante))
            """;

    @Query("select projeto from Projeto projeto where " + VISIVEL_PARA_SOLICITANTE)
    List<Projeto> listarVisiveis(@Param("idSolicitante") Integer idSolicitante);

    @Query("select projeto from Projeto projeto where projeto.id = :id and " + VISIVEL_PARA_SOLICITANTE)
    Optional<Projeto> buscarVisivel(@Param("id") Integer id, @Param("idSolicitante") Integer idSolicitante);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select item from Projeto item where item.id = :id")
    Optional<Projeto> buscarParaAlteracao(@Param("id") Integer id);

    @Query("""
            select projeto from Projeto projeto
            where projeto.usuario.id = :criador and projeto.status = 'EM_ANDAMENTO'
              and not exists (
                  select participacao.id from Participacao participacao
                  where participacao.projeto = projeto and participacao.usuario.id = :convidado
              )
            order by projeto.titulo, projeto.id
            """)
    List<Projeto> buscarElegiveisParaConvite(@Param("criador") Integer criador,
                                           @Param("convidado") Integer convidado);

    boolean existsByUsuario_Id(Integer idUsuario);

}