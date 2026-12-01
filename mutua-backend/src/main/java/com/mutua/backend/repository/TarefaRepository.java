package com.mutua.backend.repository;

import com.mutua.backend.dto.TarefaRequests.Dados;
import com.mutua.backend.model.Tarefa;
import com.mutua.backend.model.Tarefa.Estado;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

@Repository
public class TarefaRepository {
    private static final String SELECIONAR = """
            SELECT t.*, c.id AS contribuicaoAtiva
            FROM TAREFA t LEFT JOIN CONTRIBUICAO c
                 ON c.id = t.idCONTRIBUICAO AND c.excluidaEm IS NULL
            WHERE t.idPROJETO = ?
            """;
    private final JdbcClient sql;

    public TarefaRepository(JdbcClient sql) {
        this.sql = sql;
    }

    public boolean existeNoProjeto(int projeto) {
        return sql.sql("SELECT EXISTS(SELECT 1 FROM TAREFA WHERE idPROJETO = ?)")
                .param(projeto).query(Boolean.class).single();
    }

    public List<Tarefa> listar(int projeto) {
        return sql.sql(SELECIONAR + " ORDER BY t.prazo IS NULL, t.prazo, t.id")
                .param(projeto).query(this::mapear).list();
    }

    public Optional<Tarefa> buscar(int projeto, int tarefa) {
        return sql.sql(SELECIONAR + " AND t.id = ?").params(projeto, tarefa).query(this::mapear).optional();
    }

    public int criar(int projeto, Dados dados) {
        var chave = new GeneratedKeyHolder();
        sql.sql("""
                INSERT INTO TAREFA (idPROJETO, titulo, descricao, idRESPONSAVEL, estado, prazo)
                VALUES (?, ?, ?, ?, ?, ?)
                """).params(projeto, dados.titulo().strip(), dados.descricao().strip(),
                        dados.idResponsavel(), dados.estado().name(), dados.prazo()).update(chave);
        return chave.getKey().intValue();
    }

    public void editar(int projeto, int tarefa, Dados dados) {
        sql.sql("""
                UPDATE TAREFA SET titulo = ?, descricao = ?, idRESPONSAVEL = ?, estado = ?, prazo = ?
                WHERE idPROJETO = ? AND id = ?
                """).params(dados.titulo().strip(), dados.descricao().strip(), dados.idResponsavel(),
                        dados.estado().name(), dados.prazo(), projeto, tarefa).update();
    }

    public void atualizarEstado(int projeto, int tarefa, Estado estado) {
        sql.sql("UPDATE TAREFA SET estado = ? WHERE idPROJETO = ? AND id = ?")
                .params(estado.name(), projeto, tarefa).update();
    }

    public void vincular(int projeto, int tarefa, Integer contribuicao) {
        sql.sql("UPDATE TAREFA SET idCONTRIBUICAO = ? WHERE idPROJETO = ? AND id = ?")
                .params(contribuicao, projeto, tarefa).update();
    }

    public void excluir(int projeto, int tarefa) {
        sql.sql("DELETE FROM TAREFA WHERE idPROJETO = ? AND id = ?").params(projeto, tarefa).update();
    }

    private Tarefa mapear(ResultSet rs, int linha) throws SQLException {
        return new Tarefa(rs.getInt("id"), rs.getInt("idPROJETO"),
                rs.getObject("idRESPONSAVEL", Integer.class), rs.getObject("contribuicaoAtiva", Integer.class),
                rs.getString("titulo"), rs.getString("descricao"), Estado.valueOf(rs.getString("estado")),
                rs.getObject("prazo", LocalDate.class));
    }
}
