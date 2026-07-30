"""留言板：提交、审核、公开列表。"""

import uuid

import pytest


def _unique_content(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:8]}"


def test_submit_message_should_create_pending_record(api):
    content = _unique_content("pytest-submit")
    resp = api.post(
        "/api/v1/messages",
        json={"nickname": "pytest访客", "content": content},
    )
    body = api.json_body(resp)

    assert resp.status_code == 200
    assert body["code"] == 0
    assert body["data"]["message"]


def test_public_list_should_not_show_pending_message(api):
    content = _unique_content("pytest-pending")
    api.post(
        "/api/v1/messages",
        json={"nickname": "待审核", "content": content},
    )

    resp = api.get("/api/v1/messages")
    body = api.json_body(resp)

    assert resp.status_code == 200
    assert body["code"] == 0
    public_contents = [item.get("content") for item in body["data"]["records"]]
    assert content not in public_contents


def test_submit_message_should_validate_input(api):
    resp = api.post(
        "/api/v1/messages",
        json={"nickname": "", "content": ""},
    )
    body = resp.json()

    assert resp.status_code == 400
    assert body["code"] == 400


@pytest.mark.admin
def test_admin_can_approve_message(api, auth_headers):
    content = _unique_content("pytest-approve")
    api.post(
        "/api/v1/messages",
        json={"nickname": "公开用户", "content": content},
    )

    pending_resp = api.get(
        "/api/v1/admin/messages?status=PENDING",
        headers=auth_headers,
    )
    pending_body = api.json_body(pending_resp)
    records = pending_body["data"]["records"]
    message_id = next(r["id"] for r in records if r["content"] == content)

    approve_resp = api.patch(
        f"/api/v1/admin/messages/{message_id}/approve",
        headers=auth_headers,
    )
    approve_body = api.json_body(approve_resp)
    assert approve_body["data"]["status"] == "APPROVED"

    public_resp = api.get("/api/v1/messages")
    public_body = api.json_body(public_resp)
    public_contents = [item.get("content") for item in public_body["data"]["records"]]
    assert content in public_contents
