#!/bin/bash
# VPS 一次性准备：安装 Docker + swap
# 支持 OpenCloudOS / CentOS / RHEL / Ubuntu / Debian
# 用法: sudo bash scripts/vps-setup.sh

set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "请使用 root 或 sudo 运行"
  exit 1
fi

install_docker_rhel() {
  echo "    使用 Docker CE 官方源（RHEL 系）..."
  dnf install -y dnf-plugins-core
  if [ ! -f /etc/yum.repos.d/docker-ce.repo ]; then
    dnf config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
  fi
  dnf install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
  systemctl enable docker
  systemctl start docker
}

install_docker_debian() {
  echo "    使用 get.docker.com（Debian/Ubuntu）..."
  curl -fsSL https://get.docker.com | sh
  systemctl enable docker
  systemctl start docker
}

echo "==> 安装 Docker..."
if command -v docker >/dev/null 2>&1; then
  echo "    Docker 已安装: $(docker --version)"
else
  if [ -f /etc/os-release ]; then
    # shellcheck disable=SC1091
    . /etc/os-release
    case "${ID:-}${ID_LIKE:-}" in
      *opencloudos*|*centos*|*rhel*|*rocky*|*almalinux*|*fedora*|*tencentos*)
        install_docker_rhel
        ;;
      *ubuntu*|*debian*)
        install_docker_debian
        ;;
      *)
        echo "未识别的发行版: ${PRETTY_NAME:-unknown}，尝试 RHEL 系安装..."
        install_docker_rhel || install_docker_debian
        ;;
    esac
  else
    install_docker_rhel || install_docker_debian
  fi
fi

echo "==> 配置 2GB swap（4G 内存 VPS 建议）..."
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  grep -q 'vm.swappiness' /etc/sysctl.conf || echo "vm.swappiness=10" >> /etc/sysctl.conf
  sysctl -p
fi

echo "==> 创建部署目录..."
mkdir -p /opt/myspace

echo ""
echo "完成。验证: docker --version && docker compose version"
echo ""
echo "下一步："
echo "  1. cp .env.example .env 并填写域名、密码、JWT_SECRET"
echo "  2. REGISTRY_IMAGE=registry.jihulab.com/1569850369-group/self_blog"
echo "  3. docker login registry.jihulab.com && docker compose pull && docker compose up -d"
