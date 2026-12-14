# MySpace · 个人网站（全栈）

生活、游戏、技术 — 前后端分离的个人网站，一键 Docker 部署。

## 架构

```
访客 → Caddy (HTTPS)
         ├─ /          → Next.js 前端（MDX 静态内容）
         └─ /api/v1/*  → Spring Boot 后端（动态数据）
                              └─ MySQL
```

| 模块 | 技术 | 职责 |
|------|------|------|
| frontend | Next.js 16 · TypeScript · Tailwind | 页面、MDX 内容、调用 API |
| backend | Spring Boot 3 · MyBatis Plus | 留言板、浏览量等 REST API |
| mysql | MySQL 8 | 仅存动态数据，文章仍在 Git/MDX |
| caddy | Caddy 2 | HTTPS + 反向代理 |

**可扩展设计要点：**

- API 版本前缀 `/api/v1`，后续 v2 可并行
- 后端分层：`controller → service → mapper → entity`
- 内容（MDX）与动态数据（DB）分离，加功能不碰文章系统
- 前端 API 层统一封装在 `src/lib/api/`
- 新功能按模块复制：`XxxController + XxxService + XxxMapper`

## 功能

- 生活 / 游戏 / 技术 三个内容分区（MDX）
- 生活相册（Spring Boot + MySQL，`/album`）
- 全站搜索（`/search`，支持标题 / 摘要 / 标签 / **正文**，可按分区与标签筛选）
- 全部文章归档（`/posts`）与相关推荐
- 系列文章（`/series`，MDX 里 `series` + `seriesOrder`）
- 文章目录 TOC（自动提取 ## / ### 标题）
- RSS 订阅（`/feed.xml`，**全文输出**）
- 移动端汉堡菜单、默认分享图（`public/og.png`，1200×630）
- **后台在线写文章**（`/admin/posts`：新建 / 编辑 / 删除 MDX，保存后前台立即生效）
- 文章草稿（frontmatter `draft: true` 不公开）
- 留言板（Spring Boot + MySQL，**审核后公开**）
- 新留言通知（Telegram / 邮件，可选配置）
- 后台留言审核（`/admin/login` → `/admin/messages`）
- 文章浏览量统计（防刷：同 IP 24h 内只计 1 次）
- 留言防刷：同 IP 每小时最多 3 条

## 本地一键发布（不依赖 CI）

代码托管在 GitHub（`origin`）。日常更新用 `scripts/deploy-direct.ps1`：本地构建 → 打包上传 → 服务器组装镜像并重建容器。服务器不需要 Node，也不需要 CI。

```powershell
# 本地构建 + 发布（默认连 root@42.193.223.44:/opt/myspace）
powershell -ExecutionPolicy Bypass -File scripts\deploy-direct.ps1

# 跳过构建，只发布现有 .next 产物
powershell -ExecutionPolicy Bypass -File scripts\deploy-direct.ps1 -SkipBuild

# 回滚到上一个发布版本（再执行一次可切回来）
powershell -ExecutionPolicy Bypass -File scripts\deploy-direct.ps1 -Rollback
```

可选参数：`-Server`、`-User`、`-DeployPath`、`-KeyPath`（默认 `~/.ssh/jihulab_deploy`）、`-SiteUrl`（默认 `https://www.sunnykun.fun`）。每次发布会把线上的 `Caddyfile`、`docker-compose.yml`、`.env` 备份成 `*.bak-<时间戳>`，并把旧镜像标签记录在 `.deploy-prev-tag`。

> 原 GitLab CI 流程（`.gitlab-ci.yml`、`docs/DEPLOY-GITLAB.md`）已停用，仅保留作参考。

### 备份（每天 03:30 自动跑）

服务器上 `scripts/vps-backup.sh` 会把数据库、上传图片和**文章内容**打包到 `/opt/backup`，保留 7 天：

```bash
cd /opt/myspace
bash scripts/vps-backup.sh            # 手动跑一次
ls -lh /opt/backup                     # mysql-*.sql.gz / uploads-*.tar.gz / content-*.tar.gz
cat /var/log/myspace-backup.log        # 定时任务日志
```

恢复数据库（**会覆盖现有数据**，先停后端更稳妥）：

```bash
cd /opt/myspace
set -a; source .env; set +a
zcat /opt/backup/mysql-<时间戳>.sql.gz | docker compose exec -T mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" myspace
docker compose restart backend
```

恢复图片：

```bash
docker run --rm -i -v myspace_uploads_data:/data -v /opt/backup:/backup alpine \
  sh -c 'tar xzf /backup/uploads-<时间戳>.tar.gz -C /data'
```

恢复文章内容：

```bash
docker run --rm -i -v myspace_posts_data:/data -v /opt/backup:/backup alpine \
  sh -c 'tar xzf /backup/content-<时间戳>.tar.gz -C /data'
docker compose restart frontend
```

## 后台写文章（在线编辑器）

登录 `/admin/login` → **文章列表**（`/admin/posts`），可以直接：

- 新建文章：填标题、URL 标识、日期、分区、标签、摘要、封面（可直接选图上传）、系列、草稿开关，正文用 Markdown/MDX 写；
- 编辑/删除已有文章（删除带确认弹框）；
- 保存后**前台立即生效**，不需要重新构建或部署。

实现方式：文章目录 `content` 挂载成 Docker 卷（`myspace_posts_data`），内容相关页面改为运行时渲染（读卷里的 `.mdx`），所以改完刷新即见。

需要注意：

- **线上文章以卷里的文件为准**。本地 `frontend/content/posts` 只在首次部署时作为初始内容；之后本地改文章再发布不会覆盖线上（避免把线上编辑覆盖掉）。
- 如果确实想让 Git 里的内容覆盖线上（比如恢复备份、批量导入），用 `-SyncContent`：

  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts\deploy-direct.ps1 -SyncContent
  ```

- 想导出一份线上文章到本地：`docker cp myspace-frontend-1:/app/content/posts ./content-backup`

## 快速部署（VPS + GitLab，历史方案）

**推荐**：GitLab CI 构建镜像，VPS 只拉取运行（适合 4G 内存）。

详细步骤见 **[docs/DEPLOY-GITLAB.md](docs/DEPLOY-GITLAB.md)**。

```bash
# 服务器首次
sudo bash scripts/vps-setup.sh
git clone <gitlab-repo> /opt/myspace && cd /opt/myspace
cp .env.example .env   # 编辑域名、密码、REGISTRY_IMAGE
# 配置 GitLab CI Variables 后 push main 即自动部署
```

本地一键 Docker（内存充足时）：

```bash
cp .env.example .env
docker compose up -d --build
```

验证：

- 站点：`https://你的域名`
- 健康检查：`https://你的域名/api/v1/health`

## 本地开发

### 仅前端（无后端功能）

```bash
cd frontend
npm install
npm run dev
```

### 全栈联调

```bash
# 终端 1：启动 MySQL + 后端
docker compose up mysql backend

# 终端 2：前端
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

前端 `.env.local`：

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## Python 接口自动化（pytest）

独立目录 `api-tests/`，用 **pytest + requests** 对运行中的 API 做黑盒测试（适合测试岗练手/作品集）。

```powershell
# 终端 1：启动后端
cd backend
..\backend\mvnw.cmd --% spring-boot:run -Dspring-boot.run.profiles=dev

# 终端 2：跑 Python 测试
cd api-tests
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy env.example .env
pytest -v
```

详见 **[api-tests/README.md](api-tests/README.md)**。Java 集成测试仍在 `backend/src/test`（`mvn test`）。

这两套测试目前只在本地跑（`pytest -v`）；GitHub Actions 只做 lint / 构建 / 后端单元测试，见下方「自动化测试」。

## UI 自动化（Playwright + pytest）

独立目录 **`e2e-tests/`**，用 **Playwright** 开真实浏览器测前端页面与联调：

```powershell
# 终端 1：后端 + 终端 2：npm run dev（见 api-tests 说明）
cd e2e-tests
py -3 -m pip install -r requirements.txt
playwright install chromium
copy env.example .env   # 本地 dev 时 ADMIN_PASSWORD=change_me
pytest -v
```

详见 **[e2e-tests/README.md](e2e-tests/README.md)**。UI 测试只在本地跑（需要装浏览器），未纳入 GitHub Actions。

## 文章格式（MDX）

在线编辑器写的就是下面的 MDX 文件（也可以直接改卷里的文件）：

```mdx
---
title: "标题"
date: "2026-07-01"
summary: "摘要"
category: life    # life | gaming | tech
tags: ["标签"]
cover: "/covers/xxx.svg"   # 可选
draft: false               # true 时不公开（列表/搜索/RSS 均隐藏）
series: "建站日记"          # 可选，系列名称
seriesOrder: 1             # 可选，系列内排序（越小越靠前）
---

正文...
```

改个人信息：`frontend/src/config/site.ts`

## API 文档

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/health` | 健康检查 |
| GET | `/api/v1/messages?page=1&size=10` | 公开留言列表（仅 **APPROVED**） |
| POST | `/api/v1/messages` | 提交留言（默认 **PENDING**，待审核） |
| POST | `/api/v1/admin/login` | 管理员登录 `{ username, password }` |
| GET | `/api/v1/admin/messages?status=PENDING` | 审核列表（需 JWT） |
| PATCH | `/api/v1/admin/messages/{id}/approve` | 通过留言 |
| PATCH | `/api/v1/admin/messages/{id}/reject` | 拒绝留言 |
| GET | `/api/v1/albums?page=1&size=12` | 公开相册列表 |
| GET | `/api/v1/albums/{id}` | 相册详情（含照片） |
| GET | `/api/v1/posts/{slug}/views` | 查询浏览量 |
| POST | `/api/v1/posts/{slug}/views` | 浏览量 +1 |
| GET/POST/PUT/DELETE | `/api/v1/admin/albums` | 相册管理（需 JWT） |

统一响应：`{ "code": 0, "message": "ok", "data": ... }`

## 项目结构

```
self_blog/
├── frontend/                 # Next.js
│   ├── content/posts/        # MDX 文章
│   └── src/
│       ├── lib/api/          # API 封装（扩展新接口放这里）
│       └── app/              # 页面路由
├── backend/                  # Spring Boot
│   └── src/main/java/com/myspace/site/
│       ├── controller/       # REST 入口
│       ├── service/          # 业务逻辑
│       ├── mapper/           # MyBatis Plus
│       └── entity/           # 数据库实体
├── docker-compose.yml
├── Caddyfile
└── .env.example
```

## 数据库结构升级（老部署补表）

`backend/src/main/resources/db/schema.sql` 只在 MySQL 数据卷**第一次初始化**时执行，之后新增的表不会被自动创建（典型表现：`/api/v1/albums` 返回 500、`/album` 页面一直加载失败）。

补齐相册表（可重复执行，不会清空已有数据）：

```bash
cd /opt/myspace
set -a; source .env; set +a
docker compose exec -T mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" myspace < scripts/fix-albums.sql
docker compose restart backend
```

验证：`curl -s https://你的域名/api/v1/albums?page=1&size=3`

## 后台留言审核

1. 访问 `https://你的域名/admin/login`
2. 使用 `.env` 中配置的 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 登录
3. 在「待审核」中通过或拒绝留言
4. **仅「已通过」的留言**会出现在公开留言板 `/guestbook`

> 部署前务必修改 `ADMIN_PASSWORD` 和 `JWT_SECRET`（至少 32 字符）。

## 留言通知（可选）

有人提交留言后，后端会异步推送通知，**不影响留言提交**。支持 **Telegram** 或 **邮件**，配哪个用哪个。

### 方式一：Telegram（推荐）

1. 在 Telegram 找 [@BotFather](https://t.me/BotFather)，发送 `/newbot` 创建机器人，拿到 **Bot Token**
2. 给你的机器人发一条消息
3. 浏览器访问 `https://api.telegram.org/bot<你的Token>/getUpdates`，找到 `"chat":{"id":123456789}` 即为 **Chat ID**
4. 在服务器 `.env` 添加：

```bash
NOTIFY_TELEGRAM_BOT_TOKEN=123456789:ABCdefGHI...
NOTIFY_TELEGRAM_CHAT_ID=123456789
```

5. 重新部署：`docker compose up -d`

### 方式二：邮件（QQ 邮箱）

在服务器 `.env` 中配置（**授权码不要提交到 Git**）：

```bash
NOTIFY_EMAIL_TO=1569850369@qq.com
NOTIFY_EMAIL_FROM=1569850369@qq.com
MAIL_HOST=smtp.qq.com
MAIL_PORT=587
MAIL_USERNAME=1569850369@qq.com
MAIL_PASSWORD=你的QQ邮箱SMTP授权码
```

获取授权码：登录 [QQ 邮箱网页版](https://mail.qq.com) → **设置 → 账户** → 开启 **POP3/SMTP** → 点击 **生成授权码**（16 位，不是 QQ 登录密码）。

通知内容包含：昵称、留言正文、提交时间、后台审核链接（`SITE_URL/admin/messages`）。

## 自动化测试

### 后端（Spring Boot + H2）

```bash
cd backend
mvn test
```

覆盖：健康检查、留言提交/审核、管理员登录与鉴权、浏览量防刷、相册 CRUD。

测试配置：`src/test/resources/application-test.yml`（独立 H2 内存库，不影响开发/生产）。

### 前端

```bash
cd frontend
npm run lint
```

### CI

GitHub Actions（`.github/workflows/ci.yml`）在 push / PR 到 `main` 时运行两个 job：

| job | 内容 |
|-----|------|
| `frontend (lint + build)` | `npm ci` → `npm run lint` → `npm run build` |
| `backend (mvn test)` | `mvn -B test`（H2 内存库） |

部署不经过 CI：代码推上去后，本地跑 `scripts/deploy-direct.ps1` 发布（见「本地一键发布」）。

## 后续可扩展

- [x] 相册模块（生活照片，`/api/v1/albums`）
- [x] 全站搜索（`/search`）
- [ ] 留言通知（Telegram / 邮件）—— 代码已就绪，服务器 `.env` 还没配
- [x] 自动化测试（后端 API + 前端 lint，见 CI）
- [ ] Redis 缓存热门文章浏览量
- [x] 每日自动备份（数据库 + 上传图片，见「备份」）
- [x] 本地一键发布脚本（`scripts/deploy-direct.ps1`）
- [ ] 评论回复、点赞

## License

MIT
