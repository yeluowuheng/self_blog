import type { Metadata } from "next";
import Link from "next/link";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { AlbumGrid } from "@/components/album/AlbumGrid";

export const metadata: Metadata = {
  title: "相册",
  description: "生活碎片与随手拍",
};

export default function AlbumPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <AuroraBackground showOrbs={false} />
        <div className="relative mx-auto max-w-5xl px-6 py-16 md:py-20">
          <span className="text-4xl">📷</span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">相册</h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            生活的碎片，不追求出片，只是当时觉得好看。
          </p>
          <Link
            href="/life"
            className="mt-4 inline-block text-sm text-violet-400 transition hover:text-violet-300"
          >
            ← 返回生活区
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <AlbumGrid />
      </section>
    </>
  );
}
