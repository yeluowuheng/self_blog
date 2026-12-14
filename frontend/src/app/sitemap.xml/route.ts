import { getAllPosts } from "@/lib/posts";
import { getAllSeries } from "@/lib/series";
import { siteConfig } from "@/config/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Entry {
  url: string;
  lastModified?: string;
  changeFrequency: string;
  priority: number;
}

const BACKEND_URL = process.env.BACKEND_INTERNAL_URL ?? "http://localhost:8080";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** 相册在数据库里，只能运行时查；失败时降级为不含相册 */
async function albumEntries(): Promise<Entry[]> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/v1/albums?page=1&size=100`, {
      cache: "no-store",
    });
    if (!response.ok) return [];
    const json = (await response.json()) as {
      data?: { records?: { id: number; createdAt?: string }[] };
    };
    return (json.data?.records ?? []).map((album) => ({
      url: `${siteConfig.url}/album/${album.id}`,
      lastModified: album.createdAt,
      changeFrequency: "monthly",
      priority: 0.7,
    }));
  } catch {
    return [];
  }
}

function staticEntries(now: string): Entry[] {
  return [
    { url: siteConfig.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteConfig.url}/life`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteConfig.url}/gaming`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteConfig.url}/tech`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteConfig.url}/posts`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${siteConfig.url}/album`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${siteConfig.url}/series`, lastModified: now, changeFrequency: "weekly", priority: 0.75 },
    { url: `${siteConfig.url}/search`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteConfig.url}/guestbook`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteConfig.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteConfig.url}/feed.xml`, lastModified: now, changeFrequency: "daily", priority: 0.6 },
  ];
}

export async function GET() {
  const now = new Date().toISOString();

  const posts: Entry[] = getAllPosts().map((post) => ({
    url: `${siteConfig.url}/posts/${post.slug}`,
    lastModified: post.date,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const series: Entry[] = getAllSeries().map((item) => ({
    url: `${siteConfig.url}/series/${item.slug}`,
    lastModified: item.posts[0]?.date,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const albums = await albumEntries();
  const entries = [...staticEntries(now), ...posts, ...series, ...albums];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `<url>
<loc>${escapeXml(entry.url)}</loc>${entry.lastModified ? `\n<lastmod>${entry.lastModified}</lastmod>` : ""}
<changefreq>${entry.changeFrequency}</changefreq>
<priority>${entry.priority}</priority>
</url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=600, s-maxage=600",
    },
  });
}
