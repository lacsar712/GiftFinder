#!/bin/sh
set -e

echo "Waiting for PostgreSQL..."
i=0
until node -e "
const { Client } = require('pg');
const client = new Client({ connectionString: process.env.DATABASE_URL });
client.connect()
  .then(() => client.end())
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
" 2>/dev/null; do
  i=$((i + 1))
  if [ "$i" -ge 60 ]; then
    echo "PostgreSQL did not become ready in time"
    exit 1
  fi
  sleep 1
done

echo "PostgreSQL is ready"
exec node server
