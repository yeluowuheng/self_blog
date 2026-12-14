import { getAllPostsWithContent } from "@/lib/posts";
import { siteConfig } from "@/config/site";
import { categories } from "@/config/categories";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import { toHtml } from "hast-util-to-html";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FEED_SIZE = 30;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** 把 Markdown 正文渲染成 HTML，供 RSS 全文阅读 */
async function markdownToHtml(markdown: string): Promise<string> {
  const mdast = unified().use(remarkParse).use(remarkGfm).parse(markdown);
  const hast = await unified().use(remarkRehype).run(mdast as never);
  return toHtml(hast as never);
}

export async function GET() {
  const posts = getAllPostsWithContent().slice(0, FEED_SIZE);

  const items = await Promise.all(
    posts.map(async (post) => {
      const url = `${siteConfig.url}/posts/${post.slug}`;
      const categoryLabel = categories[post.category].label;
      const contentHtml = await markdownToHtml(post.content ?? "");

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.summary)}</description>
      <content:encoded><![CDATA[${contentHtml.replace(/]]>/g, "]]&gt;")}]]></content:encoded>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <category>${escapeXml(categoryLabel)}</category>
    </item>`;
    })
  );

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(siteConfig.title)}</title>
    <link>${siteConfig.url}</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteConfig.url}/feed.xml" rel="self" type="application/rss+xml"/>
    ${items.join("")}
  </channel>
</rss>`;

  return new Response(feed.trim(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
