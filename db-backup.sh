#!/bin/sh
# PostgreSQL バックアップ（本番ホストで実行）
# 保存先: (スクリプト直下)/data/db_backup

set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKUP_DIR="${BACKUP_DIR:-${SCRIPT_DIR}/data/db_backup}"
CONTAINER_NAME="${CONTAINER_NAME:-trial-master-postgres}"
if [ -f "${SCRIPT_DIR}/.env" ]; then
  set -a
  . "${SCRIPT_DIR}/.env"
  set +a
fi

KEEP_GENERATIONS=100

mkdir -p "$BACKUP_DIR"
BACKUP_FILE="${BACKUP_DIR}/backup_$(date +%Y%m%d_%H%M%S).sql.gz"
docker exec "$CONTAINER_NAME" pg_dump -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" \
  | gzip > "$BACKUP_FILE"
echo "Backup saved to ${BACKUP_FILE}"

# 古いバックアップを削除（最新 KEEP_GENERATIONS 世代のみ残す）
cd "$BACKUP_DIR"
ls -t backup_*.sql.gz 2>/dev/null | tail -n +$((KEEP_GENERATIONS + 1)) | while read -r f; do
  rm -f "$f" && echo "Removed old backup: $f"
done
