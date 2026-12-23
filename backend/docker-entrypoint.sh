#!/bin/sh
set -e

echo "Waiting for database at ${DB_HOST}:${DB_PORT} ..."
until node -e "
const { Client } = require('pg');
const client = new Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
client.connect().then(() => client.end()).catch(() => process.exit(1));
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
