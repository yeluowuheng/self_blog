import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { SeriesDetail } from "@/components/content/SeriesList";
import { getAllSeriesSlugs, getSeriesBySlug } from "@/lib/series";

interface SeriesPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllSeriesSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: SeriesPageProps): Promise<Metadata> {
  const { slug } = await params;
  const series = getSeriesBySlug(slug);
  if (!series) return { title: "未找到" };

  return {
    title: series.name,
    description: `${series.name} — 共 ${series.posts.length} 篇文章`,
  };
}

export default async function SeriesPage({ params }: SeriesPageProps) {
  const { slug } = await params;
  const series = getSeriesBySlug(slug);
  if (!series) notFound();

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <AuroraBackground showOrbs={false} />
        <div className="relative mx-auto max-w-5xl px-6 py-16 md:py-20">
          <Link
            href="/series"
            className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-violet-400"
          >
            <ArrowLeft className="h-4 w-4" />
            全部系列
          </Link>
          <span className="text-4xl">📖</span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">{series.name}</h1>
          <p className="mt-3 text-muted-foreground">共 {series.posts.length} 篇，建议按顺序阅读</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <SeriesDetail series={series} />
      </section>
    </>
  );
}
