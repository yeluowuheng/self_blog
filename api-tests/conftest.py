"""pytest 公共 fixture：HTTP 客户端、管理员 Token。"""

from __future__ import annotations

import os
from pathlib import Path

import pytest
import requests
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8080").rstrip("/")
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "test_password")
TIMEOUT = int(os.getenv("API_TIMEOUT", "10"))


class ApiClient:
    """薄封装 requests，统一 base_url 与 JSON 请求。"""

    def __init__(self, base_url: str, timeout: int) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.session = requests.Session()
        self.session.headers.update({"Accept": "application/json"})

    def _url(self, path: str) -> str:
        return f"{self.base_url}{path}"

    def get(self, path: str, **kwargs):
        return self.session.get(self._url(path), timeout=self.timeout, **kwargs)

    def post(self, path: str, **kwargs):
        return self.session.post(self._url(path), timeout=self.timeout, **kwargs)

    def patch(self, path: str, **kwargs):
        return self.session.patch(self._url(path), timeout=self.timeout, **kwargs)

    def delete(self, path: str, **kwargs):
        return self.session.delete(self._url(path), timeout=self.timeout, **kwargs)

    def json_body(self, response: requests.Response) -> dict:
        response.raise_for_status()
        data = response.json()
        assert isinstance(data, dict), "响应体应为 JSON 对象"
        return data


@pytest.fixture(scope="session")
def api() -> ApiClient:
    client = ApiClient(BASE_URL, TIMEOUT)
    try:
        resp = client.get("/api/v1/health")
        resp.raise_for_status()
    except requests.RequestException as exc:
        pytest.fail(
            f"无法连接 API（{BASE_URL}）。请先启动后端，或设置 API_BASE_URL。\n详情: {exc}"
        )
    return client


@pytest.fixture(scope="session")
def admin_token(api: ApiClient) -> str:
    resp = api.post(
        "/api/v1/admin/login",
        json={"username": ADMIN_USERNAME, "password": ADMIN_PASSWORD},
    )
    body = api.json_body(resp)
    assert body.get("code") == 0, f"管理员登录失败: {body}"
    token = body["data"]["token"]
    assert token, "登录响应缺少 token"
    return token


@pytest.fixture
def auth_headers(admin_token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {admin_token}"}
