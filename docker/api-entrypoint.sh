#!/bin/sh
set -eu
cd /app/apps/api
npx prisma db push
node dist/index.js
