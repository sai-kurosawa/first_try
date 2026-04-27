#!/bin/sh
set -e

echo "🔄 Generating Prisma Client..."
npm run prisma:generate

echo "🔄 Running database migrations..."
# 開発環境用: マイグレーションファイルを作成・適用
if [ ! -d "prisma/migrations" ] || [ -z "$(ls -A prisma/migrations 2>/dev/null)" ]; then
  echo "📝 Creating initial migration..."
  npx prisma migrate dev --name init --skip-generate
else
  echo "📝 Applying existing migrations..."
  npx prisma migrate deploy
fi

echo "✅ Database setup complete!"

echo "🚀 Starting application..."
exec "$@"

