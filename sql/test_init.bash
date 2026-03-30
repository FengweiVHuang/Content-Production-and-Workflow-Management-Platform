#!/usr/bin/env bash

cd /home/x/xliu163/cpsc304/project
set -a; source .env; set +a
sqlplus -s "$ORACLE_USER/$ORACLE_PASS@//$ORACLE_HOST:$ORACLE_PORT/$ORACLE_DBNAME" <<'SQL'
WHENEVER SQLERROR EXIT SQL.SQLCODE
@sql/init_schema_seed.sql
SELECT COUNT(*) AS creator_count FROM Creator;
SELECT COUNT(*) AS project_count FROM Project;
SELECT COUNT(*) AS content_count FROM Content;
EXIT;
SQL
echo $?