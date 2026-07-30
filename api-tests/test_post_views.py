"""文章浏览量：计数与防刷冷却。"""

import uuid


def test_increment_view_should_create_count(api):
    slug = f"pytest-view-{uuid.uuid4().hex[:8]}"

    post_resp = api.post(f"/api/v1/posts/{slug}/views")
    post_body = api.json_body(post_resp)
    assert post_body["data"]["slug"] == slug
    assert post_body["data"]["viewCount"] == 1

    get_resp = api.get(f"/api/v1/posts/{slug}/views")
    get_body = api.json_body(get_resp)
    assert get_body["data"]["viewCount"] == 1


def test_same_ip_should_not_increment_within_cooldown(api):
    slug = f"pytest-cooldown-{uuid.uuid4().hex[:8]}"

    first = api.post(f"/api/v1/posts/{slug}/views")
    first_body = api.json_body(first)
    assert first_body["data"]["viewCount"] == 1

    second = api.post(f"/api/v1/posts/{slug}/views")
    second_body = api.json_body(second)
    assert second_body["data"]["viewCount"] == 1
