"""全站搜索页。"""

import pytest
from playwright.sync_api import Page, expect


@pytest.mark.smoke
def test_search_page_should_load(page: Page, base_url: str):
    page.goto(f"{base_url}/search")

    expect(page.get_by_role("heading", name="搜索")).to_be_visible()
    expect(page.get_by_placeholder("搜索全站文章：标题、摘要或标签...")).to_be_visible()


@pytest.mark.smoke
def test_search_should_find_existing_post(page: Page, base_url: str):
    page.goto(f"{base_url}/search")
    page.get_by_placeholder("搜索全站文章：标题、摘要或标签...").fill("Next.js")

    expect(page.get_by_role("link", name="Next.js App Router 入门笔记")).to_be_visible(
        timeout=10_000
    )
