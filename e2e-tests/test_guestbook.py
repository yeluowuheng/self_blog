"""留言板表单提交与校验。"""

import uuid

import pytest
from playwright.sync_api import Page, expect


@pytest.mark.smoke
def test_guestbook_should_submit_message(page: Page, base_url: str):
    page.goto(f"{base_url}/guestbook")

    suffix = uuid.uuid4().hex[:8]
    page.locator("#nickname").fill(f"pytest-{suffix}")
    page.locator("#content").fill(f"E2E 自动化留言 {suffix}")
    page.get_by_role("button", name="发布留言").click()

    expect(page.get_by_role("status")).to_contain_text("审核", timeout=10_000)


def test_guestbook_should_validate_empty_form(page: Page, base_url: str):
    page.goto(f"{base_url}/guestbook")
    page.get_by_role("button", name="发布留言").click()

    expect(page.get_by_role("alert")).to_contain_text("请填写昵称")
