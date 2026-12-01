package com.mutua.backend.repository;

import com.mutua.backend.dto.Oportunidades.*;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

@Repository
public class OportunidadeRepository {
    private static final String VAGAS = """
            SELECT v.*, p.idUSUARIO AS idCriador, p.titulo AS projeto, p.objetivo,
                   p.status AS statusProjeto, u.nome AS criador,
                   v.quantidade - (SELECT COUNT(*) FROM CANDIDATURA c
                                   WHERE c.idVAGA = v.id AND c.situacao = 'ACEITA') AS disponiveis
            FROM VAGA_PROJETO v JOIN PROJETO p ON p.id = v.idPROJETO
            JOIN USUARIO u ON u.id = p.idUSUARIO
            """;
    private static final String CANDIDATURAS = """
            SELECT c.*, v.idPROJETO, u.nome AS candidato, v.funcao, p.titulo AS projeto
            FROM CANDIDATURA c JOIN USUARIO u ON u.id = c.idUSUARIO
            JOIN VAGA_PROJETO v ON v.id = c.idVAGA JOIN PROJETO p ON p.id = v.idPROJETO
            """;

    private final JdbcClient sql;

    public OportunidadeRepository(JdbcClient sql) {
        this.sql = sql;
    }

    public List<Vaga> explorar() {
        return sql.sql(VAGAS + " WHERE v.aberta AND p.status = 'EM_ANDAMENTO' ORDER BY p.titulo, v.id")
                .query(this::mapearVaga).list();
    }

    public boolean existeVagaNoProjeto(int projeto) {
        return sql.sql("SELECT EXISTS(SELECT 1 FROM VAGA_PROJETO WHERE idPROJETO = ?)")
                .param(projeto).query(Boolean.class).single();
    }

    public List<Vaga> vagasDoProjeto(int projeto) {
        return sql.sql(VAGAS + " WHERE v.idPROJETO = ? ORDER BY v.id")
                .param(projeto).query(this::mapearVaga).list();
    }

    public Optional<Vaga> vaga(int id) {
        return sql.sql(VAGAS + " WHERE v.id = ?").param(id).query(this::mapearVaga).optional();
    }

    public Optional<Integer> projetoDaVaga(int id) {
        return sql.sql("SELECT idPROJETO FROM VAGA_PROJETO WHERE id = ?")
                .param(id).query(Integer.class).optional();
    }

    public int publicar(int projeto, Publicacao dados) {
        var chave = new GeneratedKeyHolder();
        sql.sql("""
                INSERT INTO VAGA_PROJETO
                (idPROJETO, funcao, descricao, tecnologias, area, quantidade, modalidade, condicoes, remunerada)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """).params(projeto, dados.funcao().strip(), dados.descricao().strip(), dados.tecnologias().strip(),
                        dados.area().strip(), dados.quantidade(), dados.modalidade().name(),
                        dados.condicoes().strip(), dados.remunerada()).update(chave);
        return chave.getKey().intValue();
    }

    public void encerrar(int id) {
        sql.sql("UPDATE VAGA_PROJETO SET aberta = FALSE WHERE id = ?").param(id).update();
    }

    public List<Candidatura> candidaturasDaVaga(int vaga) {
        return sql.sql(CANDIDATURAS + " WHERE c.idVAGA = ? ORDER BY c.id")
                .param(vaga).query(this::mapearCandidatura).list();
    }

    public List<Candidatura> minhasCandidaturas(int usuario) {
        return sql.sql(CANDIDATURAS + " WHERE c.idUSUARIO = ? ORDER BY c.id DESC")
                .param(usuario).query(this::mapearCandidatura).list();
    }

    public Optional<Candidatura> candidatura(int vaga, int id) {
        return sql.sql(CANDIDATURAS + " WHERE c.idVAGA = ? AND c.id = ?")
                .params(vaga, id).query(this::mapearCandidatura).optional();
    }

    public boolean jaSeCandidatou(int vaga, int usuario) {
        return sql.sql("SELECT EXISTS(SELECT 1 FROM CANDIDATURA WHERE idVAGA = ? AND idUSUARIO = ?)")
                .params(vaga, usuario).query(Boolean.class).single();
    }

    public int candidatar(int vaga, int usuario, Inscricao dados) {
        var chave = new GeneratedKeyHolder();
        sql.sql("INSERT INTO CANDIDATURA (idVAGA, idUSUARIO, motivacao) VALUES (?, ?, ?)")
                .params(vaga, usuario, dados.motivacao().strip()).update(chave);
        return chave.getKey().intValue();
    }

    public void registrar(int candidatura, Situacao situacao) {
        sql.sql("UPDATE CANDIDATURA SET situacao = ? WHERE id = ?")
                .params(situacao.name(), candidatura).update();
    }

    private Vaga mapearVaga(ResultSet rs, int linha) throws SQLException {
        return new Vaga(rs.getInt("id"), rs.getInt("idPROJETO"), rs.getInt("idCriador"), rs.getString("criador"),
                rs.getString("projeto"), rs.getString("objetivo"), rs.getString("funcao"), rs.getString("descricao"),
                rs.getString("tecnologias"), rs.getString("area"), rs.getInt("quantidade"),
                Modalidade.valueOf(rs.getString("modalidade")), rs.getString("condicoes"),
                rs.getBoolean("remunerada"), rs.getBoolean("aberta"), rs.getInt("disponiveis"),
                rs.getString("statusProjeto"));
    }

    private Candidatura mapearCandidatura(ResultSet rs, int linha) throws SQLException {
        return new Candidatura(rs.getInt("id"), rs.getInt("idVAGA"), rs.getInt("idPROJETO"), rs.getInt("idUSUARIO"),
                rs.getString("candidato"), rs.getString("projeto"), rs.getString("funcao"),
                rs.getString("motivacao"), Situacao.valueOf(rs.getString("situacao")));
    }
}
