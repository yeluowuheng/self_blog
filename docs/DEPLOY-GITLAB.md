# GitLab + VPS 部署指南

适用：**2 核 4G / 70G** VPS，使用 **GitLab.com** 管代码，**不在 VPS 上编译**（避免 OOM）。

---

## 一、本地：推代码到 GitLab

### 1. 在 GitLab 创建空项目

GitLab → **New project** → 项目名如 `self-blog`，可见性自选，**不要**勾选「Initialize with README」（本地已有代码）。

记下 Registry 地址，形如：

`registry.gitlab.com/你的用户名/self-blog`

### 2. 初始化并推送（首次）

```powershell
cd "D:\cursor workspace\self_blog"
git add .
git status
git commit -m "Initial commit: MySpace personal site"
git branch -M main
git remote add origin https://gitlab.com/你的用户名/self-blog.git
git push -u origin main
```

> `.gitignore` 已排除：`.env`、`node_modules`、`.next`、`target`、`.cache`、上传图片、`tools/` 等。

### 3. 开启 Container Registry

项目 → **Deploy → Container Registry**（GitLab 免费版自带）。

首次 push `main` 后，CI 会自动构建并推送 `backend`、`frontend` 镜像。

---

## 二、服务器：一次性准备

### 1. SSH 登录 VPS，安装 Docker + swap

```bash
# 若已 clone 仓库
cd /opt/myspace && sudo bash scripts/vps-setup.sh

# 或仅下载脚本
curl -fsSL https://gitlab.com/你的用户名/self-blog/-/raw/main/scripts/vps-setup.sh | sudo bash
```

### 2. 部署 SSH 密钥（供 GitLab CI 使用）

**在你本地电脑**生成专用密钥（不要用日常私钥）：

```powershell
ssh-keygen -t ed25519 -C "gitlab-deploy" -f "$env:USERPROFILE\.ssh\myspace_deploy"
```

- 公钥 `myspace_deploy.pub` → 追加到 VPS `~/.ssh/authorized_keys`
- 私钥 `myspace_deploy` 全文 → 填入 GitLab CI 变量 `SSH_PRIVATE_KEY`

### 3. 克隆代码并配置 `.env`

```bash
sudo git clone https://gitlab.com/你的用户名/self-blog.git /opt/myspace
cd /opt/myspace
cp .env.example .env
nano .env
```

| 变量 | 说明 |
|------|------|
| `SITE_DOMAIN` | `blog.example.com` |
| `SITE_URL` | `https://blog.example.com` |
| `MYSQL_ROOT_PASSWORD` | 强密码 |
| `ADMIN_PASSWORD` | 后台登录密码 |
| `JWT_SECRET` | 至少 32 位随机字符串（前后端必须一致） |
| `APP_CORS_ORIGINS` | `https://blog.example.com` |
| `REGISTRY_IMAGE` | `registry.gitlab.com/你的用户名/self-blog` |

DNS：域名 **A 记录** 指向 VPS IP，防火墙放行 **80、443**。

---

## 三、GitLab CI/CD 变量

**Settings → CI/CD → Variables → Add variable**：

| 变量 | 类型 | 说明 |
|------|------|------|
| `DEPLOY_HOST` | Variable | 服务器 IP 或域名 |
| `DEPLOY_USER` | Variable | SSH 用户，如 `root` |
| `DEPLOY_PATH` | Variable | `/opt/myspace` |
| `SSH_PRIVATE_KEY` | File 或 Variable | 部署私钥，勾选 **Masked** + **Protected** |
| `DEPLOY_SSH_PORT` | Variable（可选） | 非 22 端口时填写 |

`CI_REGISTRY_*` 由 GitLab 自动注入，无需手动配置。

---

## 四、自动部署流程

```
push main → test-backend / test-frontend
          → build-backend / build-frontend → push 镜像到 Registry
          → deploy-production SSH 到 VPS → pull 镜像 → compose up
```

手动触发：GitLab → **Build → Pipelines → Run pipeline**（分支选 `main`）。

验证：

```bash
curl https://你的域名/api/v1/health
# 期望: {"status":"UP"} 或类似
```

后台：`https://你的域名/admin/login`

---

## 五、4G VPS 注意

| 建议 | 原因 |
|------|------|
| 不要在 VPS 上 `docker compose build` | 编译 Next/Java 易 OOM |
| 使用 CI 构建 + `pull` | 服务器只跑容器 |
| 保留 `vps-setup.sh` 的 2GB swap | 缓冲内存峰值 |
| 图片走 `uploads_data` 卷 | 容器重建不丢上传图 |

内存上限见 `docker-compose.yml`（MySQL 512m + 后端 384m + 前端 384m + Caddy 64m ≈ 1.3G）。

---

## 六、常见问题

**CI build 失败 `Cannot connect to Docker daemon`**

- 确认项目 **Settings → CI/CD → Runners** 有可用 Shared Runner
- `docker:dind` 服务需 GitLab 支持（GitLab.com 默认支持）

**deploy SSH 失败**

- 检查 `SSH_PRIVATE_KEY` 格式（含 `-----BEGIN` 行，无多余空格）
- VPS 上 `authorized_keys` 权限应为 `600`，目录 `700`

**pull 401 Unauthorized**

- VPS 上手动测试：`docker login registry.gitlab.com`（用 GitLab Deploy Token 或个人 Access Token）

**首次部署相册功能后 `/album` 报错**

- 老 MySQL 实例不会自动执行新表结构，需在 VPS 上手动运行 `backend/src/main/resources/db/schema.sql` 中 `albums` / `album_photos` 相关 SQL，或重建 MySQL volume（会丢失留言等数据，慎用）。

**站点 502**

- `docker compose -f docker-compose.yml -f docker-compose.prod.yml ps`
- 查看后端：`docker compose logs backend --tail 50`

---

## 七、回滚

```bash
cd /opt/myspace
export IMAGE_TAG=<上一个成功的 commit short sha>
docker compose -f docker-compose.yml -f docker-compose.prod.yml pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --no-build
```

GitLab → **Deploy → Container Registry** 可查看历史 tag（每个 commit 一个 `backend:abc1234`）。
