"""健康检查接口。"""

import pytest


@pytest.mark.smoke
def test_health_should_return_up(api):
    resp = api.get("/api/v1/health")
    body = api.json_body(resp)

    assert resp.status_code == 200
    assert body["code"] == 0
    assert body["data"]["status"] == "UP"
    assert body["data"]["service"] == "myspace-backend"
