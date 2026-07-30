import { siteConfig } from "@/config/site";
import { categories } from "@/config/categories";
import type { Post } from "@/types/post";

interface PostJsonLdProps {
  post: Post;
}

export function PostJsonLd({ post }: PostJsonLdProps) {
  const categoryLabel = categories[post.category].label;
  const url = `${siteConfig.url}/posts/${post.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    author: {
      "@type": "Person",
      name: siteConfig.author,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    url,
    articleSection: categoryLabel,
    keywords: post.tags.join(", "),
    ...(post.cover
      ? {
          image: post.cover.startsWith("http")
            ? post.cover
            : `${siteConfig.url}${post.cover}`,
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
