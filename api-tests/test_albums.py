"""相册：公开列表/详情、管理员 CRUD。"""

import pytest


@pytest.mark.smoke
def test_public_album_list_should_succeed(api):
    resp = api.get("/api/v1/albums")
    body = api.json_body(resp)

    assert resp.status_code == 200
    assert body["code"] == 0
    assert isinstance(body["data"]["records"], list)


def test_public_album_detail_when_exists(api):
    list_resp = api.get("/api/v1/albums")
    list_body = api.json_body(list_resp)
    records = list_body["data"]["records"]
    if not records:
        pytest.skip("当前环境无相册数据，跳过详情用例")

    album_id = records[0]["id"]
    resp = api.get(f"/api/v1/albums/{album_id}")
    body = api.json_body(resp)

    assert resp.status_code == 200
    assert body["code"] == 0
    assert body["data"]["id"] == album_id
    assert isinstance(body["data"]["photos"], list)


@pytest.mark.admin
def test_admin_can_create_and_delete_album(api, auth_headers):
    create_resp = api.post(
        "/api/v1/admin/albums",
        headers=auth_headers,
        json={
            "title": "pytest测试相册",
            "description": "API 自动化创建",
            "coverUrl": "/uploads/test.jpg",
            "sortOrder": 99,
            "photos": [
                {"imageUrl": "/uploads/a.jpg", "caption": "图1", "sortOrder": 1},
            ],
        },
    )
    create_body = api.json_body(create_resp)
    album_id = create_body["data"]["id"]
    assert len(create_body["data"]["photos"]) == 1

    detail_resp = api.get(f"/api/v1/albums/{album_id}")
    detail_body = api.json_body(detail_resp)
    assert detail_body["data"]["id"] == album_id

    delete_resp = api.delete(
        f"/api/v1/admin/albums/{album_id}",
        headers=auth_headers,
    )
    delete_body = api.json_body(delete_resp)
    assert delete_body["code"] == 0

    gone_resp = api.get(f"/api/v1/albums/{album_id}")
    gone_body = gone_resp.json()
    assert gone_resp.status_code == 404
    assert gone_body["code"] == 404


@pytest.mark.admin
def test_admin_album_endpoint_should_reject_missing_token(api):
    resp = api.get("/api/v1/admin/albums")
    body = resp.json()

    assert resp.status_code == 401
    assert body["code"] == 401
