# Sourced by the official MySQL entrypoint on first start with a new volume.
if [[ "${MYSQL_DATABASE:-}" != mutua || "${MYSQL_ROOT_HOST:-}" != localhost ]]; then
    mysql_error 'Mútua demo requires the mutua schema and local-only root.'
fi

# A restricted alphabet makes the generated value safe to pass via SQL stdin.
if [[ ! "${MUTUA_DB_PASSWORD:-}" =~ ^[0-9a-f]{64}$ ]]; then
    mysql_error 'MUTUA_DB_PASSWORD must be a generated 64-character lowercase hexadecimal secret.'
fi

for mutua_script in mutua_estrutura.sql mutua_v5_3_perfil.sql mutua_v5_4_tarefas.sql mutua_v5_4_oportunidades.sql dados-demo.sql; do
    docker_process_sql --default-character-set=utf8mb4 < "/opt/mutua/sql/${mutua_script}"
done
unset mutua_script

docker_process_sql <<SQL
CREATE USER 'mutua_app'@'%' IDENTIFIED BY '${MUTUA_DB_PASSWORD}' REQUIRE SSL;
GRANT SELECT, INSERT, UPDATE, DELETE ON mutua.* TO 'mutua_app'@'%';
SQL

mysql_note 'Mútua demo schema, fixtures and restricted account initialized.'
