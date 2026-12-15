FROM mysql:8.4.11
COPY deploy/mysql/demo.cnf /etc/mysql/conf.d/mutua-demo.cnf
COPY database/mutua_estrutura.sql database/mutua_v5_3_perfil.sql database/mutua_v5_4_tarefas.sql database/mutua_v5_4_oportunidades.sql /opt/mutua/sql/
COPY deploy/mysql/dados-demo.sql /opt/mutua/sql/
# The MySQL entrypoint sources non-executable scripts so they can use its SQL helper.
COPY --chmod=0644 deploy/mysql/01-init.sh /docker-entrypoint-initdb.d/01-mutua.sh
