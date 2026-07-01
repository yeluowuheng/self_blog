#!/bin/bash
# 在服务器上手动部署（不通过 CI），适合首次调试
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  echo "请先 cp .env.example .env 并编辑"
  exit 1
fi

# shellcheck disable=SC1091
source .env

if [ -z "${REGISTRY_IMAGE:-}" ] || [ -z "${IMAGE_TAG:-}" ]; then
  echo "REGISTRY_IMAGE 或 IMAGE_TAG 未设置，使用本地构建（4G VPS 可能 OOM）..."
  docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
else
  docker compose -f docker-compose.yml -f docker-compose.prod.yml pull
  docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --no-build
fi

docker compose ps
echo "Health: curl -s https://${SITE_DOMAIN}/api/v1/health"
