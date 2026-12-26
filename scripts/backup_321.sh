#!/usr/bin/env bash
# Автоматический шифрованный бэкап базы по правилу 3-2-1:
# 1) Локальный снимок на хостинге
# 2) Облачное S3-совместимое хранилище (Yandex Object Storage / Selectel / AWS)
# 3) Внешний холодный резерв (rclone / rsync на отдельный сервер)
#
# Пример cron (каждую ночь в 03:00):
# 0 3 * * * /opt/nastya-wellness/scripts/backup_321.sh >> /var/log/wellness-backup.log 2>&1

set -euo pipefail

DB_FILE="${DB_FILE:-./backend/data/wellness.db}"
BACKUP_DIR="${BACKUP_DIR:-./backups/local}"
S3_BUCKET="${BACKUP_S3_BUCKET:-}"
COLD_REMOTE="${BACKUP_COLD_REMOTE:-}"
PASSPHRASE="${BACKUP_ENCRYPTION_KEY:-}"

if [[ -z "$PASSPHRASE" ]]; then
  echo "ERROR: задай BACKUP_ENCRYPTION_KEY в переменных окружения" >&2
  exit 1
fi

STAMP=$(date +"%Y%m%d_%H%M%S")
mkdir -p "$BACKUP_DIR"

RAW_DUMP="$BACKUP_DIR/wellness_${STAMP}.sqlite3"
ENC_FILE="$BACKUP_DIR/wellness_${STAMP}.sqlite3.enc"

# 1. Консистентный локальный снимок SQLite (или pg_dump для PostgreSQL)
sqlite3 "$DB_FILE" ".backup '$RAW_DUMP'"
openssl enc -aes-256-cbc -salt -pbkdf2 -in "$RAW_DUMP" -out "$ENC_FILE" -pass env:BACKUP_ENCRYPTION_KEY
rm -f "$RAW_DUMP"

CHECKSUM=$(shasum -a 256 "$ENC_FILE" | awk '{print $1}')
echo "[1/3] Local encrypted snapshot OK: $ENC_FILE (sha256:$CHECKSUM)"

# 2. Загрузка в S3-совместимое облако
if [[ -n "$S3_BUCKET" ]] && command -v aws >/dev/null 2>&1; then
  aws s3 cp "$ENC_FILE" "s3://${S3_BUCKET}/wellness/"
  echo "[2/3] S3 cloud backup OK: s3://${S3_BUCKET}/wellness/$(basename "$ENC_FILE")"
else
  echo "[2/3] S3 skipped (укажи BACKUP_S3_BUCKET и установи aws-cli)"
fi

# 3. Внешний холодный резерв (через rclone)
if [[ -n "$COLD_REMOTE" ]] && command -v rclone >/dev/null 2>&1; then
  rclone copy "$ENC_FILE" "$COLD_REMOTE"
  echo "[3/3] Cold reserve backup OK: $COLD_REMOTE"
else
  echo "[3/3] Cold reserve skipped (укажи BACKUP_COLD_REMOTE и настрой rclone)"
fi

# Ротация локальных копий старше 14 дней
find "$BACKUP_DIR" -name "*.enc" -mtime +14 -delete
