# UI 自动化（Playwright + pytest）

用真实浏览器测 **Next.js 前端页面** 与 **后端 API 联调**，和 `api-tests/`（纯 HTTP 接口）互补。

| | api-tests | e2e-tests |
|--|-----------|-----------|
| 测什么 | 后端 `/api/v1/*` | 页面、表单、导航、前后端联调 |
| 工具 | requests | Playwright（Chromium） |
| 是否开浏览器 | 否 | 是 |

## 环境准备

```powershell
cd e2e-tests
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
playwright install chromium
copy env.example .env
```

## 启动被测服务（两个终端）

**终端 1 — 后端**（test 或 dev 均可）：

```powershell
cd backend
.\mvnw.cmd --% spring-boot:run -Dspring-boot.run.profiles=dev
```

**终端 2 — 前端**：

```powershell
cd frontend
npm run dev
```

本地 dev 时 `.env` 里 `ADMIN_PASSWORD=change_me`（与 `application-dev` 一致）。  
CI 使用 `test` profile 时为 `test_password`。

**终端 3 — 跑 E2E**：

```powershell
cd e2e-tests
pytest -v
```

## 常用命令

```powershell
pytest -v                    # 全量（8 条）
pytest -v -m smoke           # 冒烟子集
pytest -v test_guestbook.py  # 单个模块
pytest -v --headed           # 有界面模式（调试）
```

## 用例清单

| 文件 | 覆盖 |
|------|------|
| `test_home.py` | 首页区块、导航到留言板 |
| `test_guestbook.py` | 留言提交、空表单校验 |
| `test_search.py` | 搜索页、关键词搜文章 |
| `test_admin_login.py` | 后台登录成功/失败 |

## CI 自动执行

push 到 `main` 时，GitLab job **`test-e2e-ui`** 会：

1. 启动后端（test + H2）
2. `npm run build && npm start` 启动前端
3. 安装 Chromium 并执行 `pytest -v -m smoke`

失败则不会 build 前端镜像。

## 注意

- E2E 会在留言板写入测试数据（带 `pytest-` 前缀昵称）。
- 生产抽检：`BASE_URL=https://你的域名 pytest -v -m smoke`，并配置真实 `ADMIN_PASSWORD`。
