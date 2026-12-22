#!/bin/sh
set -e

echo "Waiting for database at ${DB_HOST}:${DB_PORT} ..."
until node -e "
const mysql = require('mysql2/promise');
mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
}).then(c => c.end()).catch(() => process.exit(1));
" >/dev/null 2>&1; do
  sleep 2
done
echo "Database is ready."

echo "Running migrations ..."
npx sequelize-cli db:migrate

echo "Running seeders (already-applied seeders are skipped) ..."
npx sequelize-cli db:seed:all

echo "Starting API ..."
exec "$@"
