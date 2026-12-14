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
- 私钥写入 CI 变量（**二选一**，推荐 Base64，见下节）
- 生成密钥时 **不要设 passphrase**（CI 无法交互输入密码）

### 3. 克隆代码并配置 `.env`

```bash
sudo git clone https://gitlab.com/你的用户名/self-blog.git /opt/myspace
cd /opt/myspace
cp .env.example .env
nano .env
```

| 变量 | 说明 |
|------|------|
| `SITE_DOMAIN` | `www.blog.example.com, blog.example.com`（Caddy 为列出的每个域名签证书，裸域也要写） |
| `CANONICAL_HOST` | `www.blog.example.com`（裸域等其它域名会 301 到这里） |
| `SITE_URL` | `https://www.blog.example.com`（不带结尾斜杠，写进 sitemap / RSS / OG） |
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
| `SSH_PRIVATE_KEY_BASE64` | Variable | **推荐**：私钥 Base64 单行，见下方生成方式；**不要勾选 Masked** |
| `SSH_PRIVATE_KEY` | File | 备选：私钥文件；**不要勾选 Masked**（多行密钥 Mask 会损坏内容） |
| `DEPLOY_SSH_PORT` | Variable（可选） | 非 22 端口时填写 |

**生成 `SSH_PRIVATE_KEY_BASE64`（Windows，推荐）**

```powershell
# 若密钥路径不同，改 scripts/encode-deploy-key.ps1 里的 $key
powershell -File scripts/encode-deploy-key.ps1
```

复制输出的整行到 CI 变量 `SSH_PRIVATE_KEY_BASE64`（Variable 类型，Protected 可勾，**Masked 不要勾**）。

若同时配置了 `SSH_PRIVATE_KEY_BASE64` 与 `SSH_PRIVATE_KEY`，CI **优先使用 Base64**。

`CI_REGISTRY_*` 由 GitLab 自动注入，无需手动配置。

---

## 四、自动部署流程

```
push main → test-backend（Java 集成测试）
          → test-api-python（pytest 接口冒烟）
          → test-e2e-ui（Playwright UI 冒烟）
          → test-frontend（lint）
          → build-backend / build-frontend → push 镜像
          → deploy-production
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

**deploy 失败 `connection reset by peer` / `failed to fetch oauth token`**

- 原因：VPS 直连极狐 Registry 拉 frontend 大镜像时网络不稳定。
- 新版 CI 改为在 **Runner 上 pull**，再通过 SSH **流式 `docker save | docker load`** 传到 VPS，不再让 VPS 拉私有镜像。
- VPS 只需拉 Docker Hub 上的 `mysql`、`caddy`（体积小，一般稳定）。
- 若仍失败，把 `Streaming backend/frontend images` 之后的日志发出来。

**deploy 失败 `could not read Username for 'https://jihulab.com'`**

- 原因：VPS 上仓库 remote 是 HTTPS，CI 非交互执行 `git fetch` 无法输入账号。
- 新版 `.gitlab-ci.yml` 会在 fetch 前用 `CI_JOB_TOKEN` 临时设置 remote（无需手改 VPS）。
- 若仍失败：在极狐创建 **项目访问令牌**（`read_repository`），写入 CI 变量 `GIT_DEPLOY_TOKEN`，并在 VPS 执行：
  `git remote set-url origin https://oauth2:令牌@jihulab.com/1569850369-group/self_blog.git`

**deploy SSH 失败 `error in libcrypto` / `ssh-keygen cannot read key`**

日志里出现 `Using SSH_PRIVATE_KEY file path` 且 `error in libcrypto`，说明 **私钥在 CI 变量里已损坏**，常见原因：

1. 给 `SSH_PRIVATE_KEY` 勾了 **Masked**（多行密钥不支持 Mask，内容会被截断/改坏）
2. 复制私钥时多了空格、少了 `BEGIN`/`END` 行，或密钥设了 passphrase

**修复步骤：**

1. 删除 CI 里旧的 `SSH_PRIVATE_KEY` / `SSH_PRIVATE_KEY_BASE64`
2. 本地执行 `powershell -File scripts/encode-deploy-key.ps1`（或把脚本里路径改成你的 `myspace_deploy`）
3. 新建变量 `SSH_PRIVATE_KEY_BASE64`，粘贴整行 Base64，**不要 Masked**，Protected 可选
4. 重新 Run pipeline（main）

**其他 SSH 问题**

- VPS 上 `authorized_keys` 权限 `600`，`~/.ssh` 权限 `700`
- 用 `ssh -i ~/.ssh/myspace_deploy root@你的IP` 在本地先测能否登录

**pull 401 Unauthorized**

- VPS 上手动测试：`docker login registry.gitlab.com`（用 GitLab Deploy Token 或个人 Access Token）

**首次部署相册功能后 `/album` 报错**

- 老 MySQL 实例不会自动执行新表结构（`schema.sql` 只在数据卷首次初始化时运行）。执行 `scripts/fix-albums.sql` 即可补齐 `albums` / `album_photos`，可重复执行且不清空数据：

  ```bash
  cd /opt/myspace
  set -a; source .env; set +a
  docker compose exec -T mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" myspace < scripts/fix-albums.sql
  docker compose restart backend
  ```

- 实在不行再重建 MySQL volume（会丢失留言等数据，慎用）。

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
