import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { MDXContent } from "@/components/blog/MDXContent";
import { CategoryBadge } from "@/components/content/CategoryBadge";
import { PostViewCounter } from "@/components/post/PostViewCounter";
import { categories } from "@/config/categories";
import { formatDate } from "@/lib/utils";
import { getAllSlugs, getPostBySlug } from "@/lib/posts";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "未找到" };

  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      type: "article",
      publishedTime: post.date,
      ...(post.cover ? { images: [post.cover] } : {}),
    },
  };
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const categoryMeta = categories[post.category];

  return (
    <article>
      {post.cover && (
        <div className="relative h-56 w-full overflow-hidden md:h-72">
          <Image
            src={post.cover}
            alt=""
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        </div>
      )}

      <div className="mx-auto max-w-3xl px-6 py-12 md:py-16">
        <Link
          href={categoryMeta.href}
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-violet-400"
        >
          <ArrowLeft className="h-4 w-4" />
          返回{categoryMeta.label}
        </Link>

        <header className="mb-10 border-b border-white/5 pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <CategoryBadge category={post.category} />
            <time className="text-sm text-muted-foreground">
              {formatDate(post.date)}
            </time>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            {post.title}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">{post.summary}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs"
              >
                #{tag}
              </span>
            ))}
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {post.readingTime}
            </span>
            <PostViewCounter slug={post.slug} />
          </div>
        </header>

        <MDXContent source={post.content} />
      </div>
    </article>
  );
}
