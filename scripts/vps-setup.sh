#!/bin/bash
# 在全新 VPS（Ubuntu/Debian）上运行一次，安装 Docker 并配置 swap
# 用法: curl -fsSL ... | bash   或   sudo bash scripts/vps-setup.sh

set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "请使用 root 或 sudo 运行"
  exit 1
fi

echo "==> 安装 Docker..."
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
  systemctl enable docker
  systemctl start docker
fi

echo "==> 配置 2GB swap（4G 内存 VPS 建议）..."
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo "vm.swappiness=10" >> /etc/sysctl.conf
  sysctl -p
fi

echo "==> 创建部署目录..."
mkdir -p /opt/myspace

echo ""
echo "完成。下一步："
echo "  1. 将 SSH 公钥加入 ~/.ssh/authorized_keys（供 GitLab CI 部署）"
echo "  2. git clone 你的 GitLab 仓库到 /opt/myspace"
echo "  3. cp .env.example .env 并填写域名、密码、JWT_SECRET"
echo "  4. 在 .env 中设置 REGISTRY_IMAGE=registry.gitlab.com/你的用户名/项目名"
echo "  5. 推送 main 分支触发 GitLab CI 自动部署"
