"""首页与导航。"""

import pytest
from playwright.sync_api import Page, expect


@pytest.mark.smoke
def test_home_page_should_show_key_sections(page: Page, base_url: str):
    page.goto(base_url)

    expect(page.get_by_role("link", name="SunnySpace").first).to_be_visible()
    expect(page.get_by_role("heading", name="最近更新")).to_be_visible()
    expect(page.get_by_role("heading", name="逛逛我的小站")).to_be_visible()


@pytest.mark.smoke
def test_header_should_navigate_to_guestbook(page: Page, base_url: str):
    page.goto(base_url)
    page.get_by_role("link", name="留言", exact=True).click()

    expect(page).to_have_url(f"{base_url}/guestbook")
    expect(page.get_by_role("heading", name="留言板")).to_be_visible()
