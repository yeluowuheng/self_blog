"""管理员登录与鉴权。"""

import pytest

from conftest import ADMIN_PASSWORD, ADMIN_USERNAME


@pytest.mark.admin
def test_login_with_valid_credentials_should_return_token(api):
    resp = api.post(
        "/api/v1/admin/login",
        json={"username": ADMIN_USERNAME, "password": ADMIN_PASSWORD},
    )
    body = api.json_body(resp)

    assert resp.status_code == 200
    assert body["code"] == 0
    assert body["data"]["token"]
    assert body["data"]["expiresInHours"] == 24


@pytest.mark.admin
def test_login_with_invalid_credentials_should_fail(api):
    resp = api.post(
        "/api/v1/admin/login",
        json={"username": ADMIN_USERNAME, "password": "wrong-password-xyz"},
    )
    body = resp.json()

    assert resp.status_code == 401
    assert body["code"] == 401


@pytest.mark.admin
def test_admin_endpoint_should_reject_missing_token(api):
    resp = api.get("/api/v1/admin/messages")
    body = resp.json()

    assert resp.status_code == 401
    assert body["code"] == 401


@pytest.mark.admin
def test_admin_endpoint_should_accept_valid_token(api, auth_headers):
    resp = api.get("/api/v1/admin/messages", headers=auth_headers)
    body = api.json_body(resp)

    assert resp.status_code == 200
    assert body["code"] == 0
