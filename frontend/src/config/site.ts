// 构建期注入（NEXT_PUBLIC_* 会被内联进产物）；未注入时按环境兜底，避免 sitemap/RSS 出现 localhost
const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const fallbackSiteUrl =
  process.env.NODE_ENV === "production"
    ? "https://www.sunnykun.fun"
    : "http://localhost:3000";

export const siteConfig = {
  name: "SunnySpace",
  title: "SunnySpace · 个人网站",
  description: "我的生活、游戏与技术 — 一个属于我自己的小角落",
  author: "Sunny",
  tagline: "生活 · 游戏 · 代码，都想记录下来",
  bio: "普通年轻人，白天写代码，晚上打游戏，周末出门走走。这个网站是我的线上小窝：分享生活日常、游戏记录，偶尔也写写技术笔记。",
  url: envSiteUrl ? envSiteUrl.replace(/\/$/, "") : fallbackSiteUrl,
  links: {
    github: "https://github.com",
    email: "1569850369@qq.com",
  },
  interests: ["测试", "单机游戏", "燕云十六声", "Next.js", "Spring Boot"],
};
