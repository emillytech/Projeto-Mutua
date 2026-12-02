package com.mutua.backend;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertFalse;

class BancoMySqlDescartavelTests {
    private final String schema = "mutuatest" + UUID.randomUUID().toString().replace("-", "");
    private final String servidor = UUID.randomUUID().toString();
    private final String marcador = UUID.randomUUID().toString();
    private final Map<String, String> ambiente = new HashMap<>();
    private final JdbcSimulado jdbc = new JdbcSimulado();

    @BeforeEach
    void preparar() {
        ambiente.put(BancoMySqlDescartavel.ATIVACAO, "1");
        ambiente.put("MUTUA_TESTE_MYSQL_SCHEMA", schema);
        ambiente.put("MUTUA_TESTE_MYSQL_USUARIO", "mutuatest_suite");
        ambiente.put("MUTUA_TESTE_MYSQL_SENHA", UUID.randomUUID().toString());
        ambiente.put("MUTUA_TESTE_MYSQL_UUID", servidor);
        ambiente.put("MUTUA_TESTE_MYSQL_MARCADOR", marcador);
        jdbc.valores.put("SELECT DATABASE()", schema);
        jdbc.valores.put("SELECT @@port", 43561);
        jdbc.valores.put("SELECT @@server_uuid", servidor);
        jdbc.valores.put("SELECT CURRENT_USER()", "mutuatest_suite@localhost");
        jdbc.valores.put("SELECT CURRENT_ROLE()", "NONE");
        jdbc.linhas.put("SHOW GRANTS FOR CURRENT_USER", List.of(
                "GRANT USAGE ON *.* TO `mutuatest_suite`@`localhost`",
                "GRANT SELECT, INSERT, UPDATE, DELETE ON `" + schema + "`.* TO `mutuatest_suite`@`localhost`",
                "GRANT SELECT ON `performance_schema`.`data_lock_waits` TO `mutuatest_suite`@`localhost`",
                "GRANT SELECT ON `performance_schema`.`data_locks` TO `mutuatest_suite`@`localhost`"));
        jdbc.linhas.put("SELECT token FROM MUTUA_TEST_ISOLATION", List.of(marcador));
    }

    @ParameterizedTest
    @ValueSource(strings = {"mutua", "mutua_homologacao_sprint2", "mutua_11561", "qualquer_outro"})
    void rejeitaSchemaNaoDescartavelNaConfiguracao(String nome) {
        ambiente.put("MUTUA_TESTE_MYSQL_SCHEMA", nome);
        assertThrows(IllegalStateException.class, () -> BancoMySqlDescartavel.carregar(ambiente::get));
    }

    @Test
    void exigeAutorizacaoCredencialExternaEContaDeTeste() {
        ambiente.remove(BancoMySqlDescartavel.ATIVACAO);
        assertThrows(IllegalStateException.class, () -> BancoMySqlDescartavel.carregar(ambiente::get));
        ambiente.put(BancoMySqlDescartavel.ATIVACAO, "1");
        ambiente.remove("MUTUA_TESTE_MYSQL_SENHA");
        assertThrows(IllegalStateException.class, () -> BancoMySqlDescartavel.carregar(ambiente::get));
        ambiente.put("MUTUA_TESTE_MYSQL_SENHA", UUID.randomUUID().toString());
        ambiente.put("MUTUA_TESTE_MYSQL_USUARIO", "root");
        assertThrows(IllegalStateException.class, () -> BancoMySqlDescartavel.carregar(ambiente::get));
    }

    @Test
    void aceitaApenasASessaoSimuladaComTodosOsControles() {
        assertDoesNotThrow(() -> BancoMySqlDescartavel.carregar(ambiente::get).verificarSessao(jdbc));
    }

    @ParameterizedTest
    @ValueSource(strings = {"mutua", "mutua_homologacao_sprint2"})
    void rejeitaSchemaEfetivoIncorreto(String nome) {
        jdbc.valores.put("SELECT DATABASE()", nome);
        verificarRejeicao();
        assertFalse(jdbc.consultas.contains("SELECT @@port"));
    }

    @Test
    void rejeitaPortaOuIdentidadeDeInstanciaDiferente() {
        jdbc.valores.put("SELECT @@port", 3306);
        verificarRejeicao();
        jdbc.valores.put("SELECT @@port", 43561);
        jdbc.valores.put("SELECT @@server_uuid", UUID.randomUUID().toString());
        verificarRejeicao();
    }

    @Test
    void rejeitaContaEfetivaRoleOuPermissaoAmpla() {
        jdbc.valores.put("SELECT CURRENT_USER()", "root@localhost");
        verificarRejeicao();
        jdbc.valores.put("SELECT CURRENT_USER()", "mutuatest_suite@localhost");
        jdbc.valores.put("SELECT CURRENT_ROLE()", "uma_role");
        verificarRejeicao();
        jdbc.valores.put("SELECT CURRENT_ROLE()", "NONE");
        jdbc.linhas.put("SHOW GRANTS FOR CURRENT_USER", List.of(
                "GRANT SELECT, INSERT, UPDATE, DELETE ON *.* TO `mutuatest_suite`@`localhost`"));
        verificarRejeicao();
    }

    @Test
    void rejeitaMarcadorAusenteDiferenteOuDuplicado() {
        jdbc.linhas.put("SELECT token FROM MUTUA_TEST_ISOLATION", List.of());
        verificarRejeicao();
        jdbc.linhas.put("SELECT token FROM MUTUA_TEST_ISOLATION", List.of(UUID.randomUUID().toString()));
        verificarRejeicao();
        jdbc.linhas.put("SELECT token FROM MUTUA_TEST_ISOLATION", List.of(marcador, marcador));
        verificarRejeicao();
    }

    private void verificarRejeicao() {
        assertThrows(IllegalStateException.class, () -> BancoMySqlDescartavel.carregar(ambiente::get).verificarSessao(jdbc));
    }

    private static class JdbcSimulado extends JdbcTemplate {
        private final Map<String, Object> valores = new HashMap<>();
        private final Map<String, List<String>> linhas = new HashMap<>();
        private final List<String> consultas = new ArrayList<>();

        @Override
        public <T> T queryForObject(String sql, Class<T> tipo) {
            consultas.add(sql);
            return tipo.cast(valores.get(sql));
        }

        @Override
        public <T> List<T> queryForList(String sql, Class<T> tipo) {
            consultas.add(sql);
            return linhas.get(sql).stream().map(tipo::cast).toList();
        }
    }
}
