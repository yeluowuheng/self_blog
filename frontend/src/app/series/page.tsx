import type { Metadata } from "next";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { SeriesList } from "@/components/content/SeriesList";
import { getAllSeries } from "@/lib/series";

export const metadata: Metadata = {
  title: "系列文章",
  description: "按主题连载的文章集合",
};

export const dynamic = "force-dynamic";

export default function SeriesIndexPage() {
  const seriesList = getAllSeries();

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <AuroraBackground showOrbs={false} />
        <div className="relative mx-auto max-w-5xl px-6 py-16 md:py-20">
          <span className="text-4xl">📖</span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">系列文章</h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            把一个主题拆成多篇，按顺序阅读更系统。
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <SeriesList seriesList={seriesList} />
      </section>
    </>
  );
}
