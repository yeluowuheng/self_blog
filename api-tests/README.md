# Python 接口自动化（pytest + requests）

对 **已运行的后端 API** 发真实 HTTP 请求，与 `backend/src/test` 里的 Java MockMvc 测试互补：

| | Java 集成测试 | Python pytest |
|--|--------------|---------------|
| 运行方式 | `mvn test`，内存 H2 | 对 localhost 或线上 URL |
| 典型场景 | 提交前 CI、回归 | 测试岗作品集、冒烟、联调 |
| 技术栈 | JUnit 5 + MockMvc | pytest + requests |

## 环境准备

```powershell
cd api-tests
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy env.example .env
```

> 若 `python` 命令不可用，Windows 上可用 `py -3` 代替。

编辑 `.env`：

| 变量 | 说明 |
|------|------|
| `API_BASE_URL` | 如 `http://localhost:8080` 或 `https://你的域名` |
| `ADMIN_USERNAME` | 后台用户名 |
| `ADMIN_PASSWORD` | 后台密码（生产勿用默认值） |

## 启动被测后端

本地需先起 Spring Boot（dev 或 test 配置均可）：

```powershell
cd backend
..\backend\mvnw.cmd --% spring-boot:run -Dspring-boot.run.profiles=dev
```

另开终端跑测试：

```powershell
cd api-tests
pytest -v
```

## CI 自动冒烟

push 到 **`main`** 后，极狐 GitLab 流水线 **test** 阶段会跑 job **`test-api-python`**：

1. 打包并启动后端（`test` profile + H2，与 Java 测试同配置）
2. 等待 `/api/v1/health` 就绪
3. 执行 `pytest -v`（15 条用例）

**任一测试失败 → 不会 build 镜像、不会 deploy**。本地改完可先：

```powershell
cd api-tests
pytest -v
```

## 常用命令

```powershell
# 全量
pytest -v

# 仅冒烟（适合生产）
pytest -v -m smoke

# 跳过需管理员的用例
pytest -v -m "not admin"

# 指定文件
pytest -v test_health.py test_messages.py
```

## 用例清单

| 文件 | 覆盖 |
|------|------|
| `test_health.py` | GET `/api/v1/health` |
| `test_admin_auth.py` | 登录成功/失败、Token 鉴权 |
| `test_messages.py` | 留言提交、校验、审核、公开列表 |
| `test_albums.py` | 相册列表/详情、管理员 CRUD |
| `test_post_views.py` | 浏览量 + 同 IP 冷却 |

## 注意

- 留言/相册 CRUD 会在数据库写入测试数据；留言审核用例会留下已审核记录。
- 对 **生产环境** 建议：`pytest -v -m smoke`，且 `.env` 使用真实管理员密码。
- 默认 `test_password` 仅适用于本地 dev / Java `test` profile。
