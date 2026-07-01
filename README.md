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
- 留言板（Spring Boot + MySQL，**审核后公开**）
- 后台留言审核（`/admin/login` → `/admin/messages`）
- 文章浏览量统计（防刷：同 IP 24h 内只计 1 次）
- 留言防刷：同 IP 每小时最多 3 条

## 快速部署（VPS + GitLab）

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

## 写内容

`frontend/content/posts/*.mdx`：

```mdx
---
title: "标题"
date: "2026-07-01"
summary: "摘要"
category: life    # life | gaming | tech
tags: ["标签"]
cover: "/covers/xxx.svg"   # 可选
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
| GET | `/api/v1/posts/{slug}/views` | 查询浏览量 |
| POST | `/api/v1/posts/{slug}/views` | 浏览量 +1 |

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

## 后台留言审核

1. 访问 `https://你的域名/admin/login`
2. 使用 `.env` 中配置的 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 登录
3. 在「待审核」中通过或拒绝留言
4. **仅「已通过」的留言**会出现在公开留言板 `/guestbook`

> 部署前务必修改 `ADMIN_PASSWORD` 和 `JWT_SECRET`（至少 32 字符）。

## 后续可扩展

- [ ] 相册模块（生活照片，`/api/v1/albums`）
- [ ] Redis 缓存热门文章浏览量
- [x] GitLab CI 自动部署（见 docs/DEPLOY-GITLAB.md）
- [ ] 评论回复、点赞

## License

MIT
