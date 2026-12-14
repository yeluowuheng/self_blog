#!/usr/bin/env bash
# MySQL + 上传图片备份（在 VPS 上执行）
#
# 用法：
#   cd /opt/myspace && bash scripts/vps-backup.sh
#
# 环境变量（可选）：
#   BACKUP_DIR   备份目录，默认 /opt/backup
#   KEEP_DAYS    保留天数，默认 7
#
# 生成：
#   mysql-<时间戳>.sql.gz     数据库全量（结构 + 数据）
#   uploads-<时间戳>.tar.gz   上传的图片（Docker 卷 uploads_data）
set -euo pipefail

cd "$(dirname "$0")/.."
BACKUP_DIR="${BACKUP_DIR:-/opt/backup}"
KEEP_DAYS="${KEEP_DAYS:-7}"
STAMP="$(date +%Y%m%d-%H%M%S)"

if [ ! -f .env ]; then
  echo "ERROR: .env not found (run from the deploy directory)" >&2
  exit 1
fi

MYSQL_PASSWORD="$(grep -E '^MYSQL_ROOT_PASSWORD=' .env | cut -d= -f2- | tr -d "\"'")"
if [ -z "$MYSQL_PASSWORD" ]; then
  echo "ERROR: MYSQL_ROOT_PASSWORD is empty in .env" >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"

echo "[$(date '+%F %T')] dumping database ..."
docker compose exec -T mysql \
  mysqldump -uroot -p"$MYSQL_PASSWORD" \
  --single-transaction --routines --triggers --no-tablespaces myspace < /dev/null \
  | gzip -1 > "$BACKUP_DIR/mysql-$STAMP.sql.gz"

echo "[$(date '+%F %T')] archiving uploads ..."
docker exec myspace-frontend-1 tar czf - -C /app/public/uploads . < /dev/null \
  > "$BACKUP_DIR/uploads-$STAMP.tar.gz"

echo "[$(date '+%F %T')] archiving content (posts) ..."
docker exec myspace-frontend-1 tar czf - -C /app/content . < /dev/null \
  > "$BACKUP_DIR/content-$STAMP.tar.gz"

# 校验：gzip 完整性 + 非空
for f in "$BACKUP_DIR/mysql-$STAMP.sql.gz" "$BACKUP_DIR/uploads-$STAMP.tar.gz" "$BACKUP_DIR/content-$STAMP.tar.gz"; do
  if ! gzip -t "$f" 2>/dev/null; then
    echo "ERROR: backup is corrupted: $f" >&2
    exit 1
  fi
  if [ ! -s "$f" ]; then
    echo "ERROR: backup is empty: $f" >&2
    exit 1
  fi
done

# 清理过期备份
find "$BACKUP_DIR" -maxdepth 1 -type f -name 'mysql-*.sql.gz' -mtime "+$KEEP_DAYS" -delete
find "$BACKUP_DIR" -maxdepth 1 -type f -name 'uploads-*.tar.gz' -mtime "+$KEEP_DAYS" -delete
find "$BACKUP_DIR" -maxdepth 1 -type f -name 'content-*.tar.gz' -mtime "+$KEEP_DAYS" -delete

DB_SIZE="$(du -h "$BACKUP_DIR/mysql-$STAMP.sql.gz" | cut -f1)"
UP_SIZE="$(du -h "$BACKUP_DIR/uploads-$STAMP.tar.gz" | cut -f1)"
CT_SIZE="$(du -h "$BACKUP_DIR/content-$STAMP.tar.gz" | cut -f1)"
TOTAL="$(find "$BACKUP_DIR" -maxdepth 1 -type f | wc -l)"
echo "[$(date '+%F %T')] done: mysql=$DB_SIZE uploads=$UP_SIZE content=$CT_SIZE (keep ${KEEP_DAYS}d, ${TOTAL} files in $BACKUP_DIR)"
