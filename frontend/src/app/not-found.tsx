import Link from "next/link";
import { FileText, Home } from "lucide-react";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { GradientText } from "@/components/effects/GradientText";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden border-b border-white/5">
      <AuroraBackground showOrbs={false} />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 py-24 text-center md:py-32">
        <span className="text-5xl">🧭</span>
        <p className="mt-6 text-sm font-medium tracking-[0.3em] text-muted-foreground">404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
          这条路<GradientText as="span">走不通</GradientText>
        </h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          页面可能被移动或删掉了。回首页看看，或者去翻翻全部文章。
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-white/90"
          >
            <Home className="h-4 w-4" />
            回首页
          </Link>
          <Link
            href="/posts"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium transition hover:border-white/20 hover:bg-white/10"
          >
            <FileText className="h-4 w-4" />
            全部文章
          </Link>
        </div>
      </div>
    </section>
  );
}
