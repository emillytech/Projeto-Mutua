package com.mutua.backend;

import java.util.Set;
import java.util.function.Function;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;

final class BancoMySqlDescartavel {
    static final String ATIVACAO = "MUTUA_TESTE_MYSQL_ISOLADO";
    private static final int PORTA = 43561;
    private static final String UUID_CANONICO = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
    private final String schema;
    private final String usuario;
    private final String senha;
    private final String servidor;
    private final String marcador;

    private BancoMySqlDescartavel(String schema, String usuario, String senha, String servidor, String marcador) {
        this.schema = schema;
        this.usuario = usuario;
        this.senha = senha;
        this.servidor = servidor;
        this.marcador = marcador;
    }

    static BancoMySqlDescartavel carregar(Function<String, String> ambiente) {
        exigir("1".equals(ambiente.apply(ATIVACAO)), "Autorização explícita da suíte ausente.");
        String schema = obrigatoria(ambiente, "MUTUA_TESTE_MYSQL_SCHEMA");
        exigir(!"mutua".equalsIgnoreCase(schema) && !"mutua_homologacao_sprint2".equalsIgnoreCase(schema),
                "Schema persistente proibido para a suíte.");
        exigir(schema.matches("mutuatest[0-9a-f]{32}"), "Use um schema descartável exclusivo desta execução.");
        String usuario = obrigatoria(ambiente, "MUTUA_TESTE_MYSQL_USUARIO");
        exigir(usuario.matches("mutuatest_[a-z0-9]{1,16}"), "Use a conta restrita da suíte.");
        String senha = obrigatoria(ambiente, "MUTUA_TESTE_MYSQL_SENHA");
        String servidor = obrigatoria(ambiente, "MUTUA_TESTE_MYSQL_UUID");
        String marcador = obrigatoria(ambiente, "MUTUA_TESTE_MYSQL_MARCADOR");
        exigir(servidor.matches(UUID_CANONICO) && marcador.matches(UUID_CANONICO) && !servidor.equals(marcador),
                "A suíte requer UUID do servidor e marcador independente.");
        return new BancoMySqlDescartavel(schema, usuario, senha, servidor, marcador);
    }

    void configurar(DynamicPropertyRegistry registro) {
        String url = "jdbc:mysql://127.0.0.1:" + PORTA + "/" + schema;
        registro.add("spring.datasource.url", () -> url);
        registro.add("spring.datasource.username", () -> usuario);
        registro.add("spring.datasource.password", () -> senha);
        registro.add("spring.datasource.hikari.jdbc-url", () -> url);
        registro.add("spring.datasource.hikari.username", () -> usuario);
        registro.add("spring.datasource.hikari.password", () -> senha);
    }

    String schema() {
        return schema;
    }

    void verificarSessao(JdbcTemplate jdbc) {
        exigir(schema.equals(jdbc.queryForObject("SELECT DATABASE()", String.class)),
                "A sessão MySQL não está no schema descartável configurado.");
        exigir(Integer.valueOf(PORTA).equals(jdbc.queryForObject("SELECT @@port", Integer.class))
                        && servidor.equals(jdbc.queryForObject("SELECT @@server_uuid", String.class)),
                "A identidade da instância descartável não foi confirmada.");
        String conta = jdbc.queryForObject("SELECT CURRENT_USER()", String.class);
        exigir(conta != null && conta.matches(usuario + "@[a-zA-Z0-9%.:-]+")
                        && "NONE".equals(jdbc.queryForObject("SELECT CURRENT_ROLE()", String.class)),
                "A sessão deve usar a conta restrita sem roles ativas.");

        // O schema contém apenas letras e dígitos e não vira curinga em um GRANT.
        String sufixo = " TO `%s`@`%s`".formatted(usuario, conta.substring(usuario.length() + 1));
        Set<String> esperadas = Set.of(
                "GRANT USAGE ON *.*" + sufixo,
                "GRANT SELECT, INSERT, UPDATE, DELETE ON `" + schema + "`.*" + sufixo,
                "GRANT SELECT ON `performance_schema`.`data_locks`" + sufixo,
                "GRANT SELECT ON `performance_schema`.`data_lock_waits`" + sufixo);
        exigir(esperadas.equals(Set.copyOf(jdbc.queryForList("SHOW GRANTS FOR CURRENT_USER", String.class))),
                "Os privilégios da conta de teste não correspondem ao mínimo previsto.");

        var marcadores = jdbc.queryForList("SELECT token FROM MUTUA_TEST_ISOLATION", String.class);
        exigir(marcadores.size() == 1 && marcador.equals(marcadores.getFirst()),
                "O schema não contém o marcador descartável da execução.");
    }

    private static String obrigatoria(Function<String, String> ambiente, String nome) {
        String valor = ambiente.apply(nome);
        exigir(valor != null && !valor.isBlank(), "Variável obrigatória ausente: " + nome);
        return valor;
    }

    private static void exigir(boolean condicao, String mensagem) {
        if (!condicao) {
            throw new IllegalStateException(mensagem);
        }
    }
}
