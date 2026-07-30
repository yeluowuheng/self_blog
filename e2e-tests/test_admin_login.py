"""后台登录。"""

import pytest
from playwright.sync_api import Page, expect


@pytest.mark.smoke
def test_admin_login_success(page: Page, base_url: str, admin_credentials: dict[str, str]):
    page.goto(f"{base_url}/admin/login")

    page.get_by_placeholder("用户名").fill(admin_credentials["username"])
    page.get_by_placeholder("密码").fill(admin_credentials["password"])
    page.get_by_role("button", name="登录").click()

    expect(page).to_have_url(f"{base_url}/admin", timeout=10_000)
    expect(page.get_by_role("heading", name="概览")).to_be_visible()


def test_admin_login_with_wrong_password_should_fail(page: Page, base_url: str):
    page.goto(f"{base_url}/admin/login")

    page.get_by_placeholder("用户名").fill("admin")
    page.get_by_placeholder("密码").fill("wrong-password")
    page.get_by_role("button", name="登录").click()

    expect(page).to_have_url(f"{base_url}/admin/login")
    expect(page.get_by_text("用户名或密码错误")).to_be_visible(timeout=10_000)
