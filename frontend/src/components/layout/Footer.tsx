import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/5 py-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 text-sm text-muted-foreground sm:flex-row">
        <p>
          © {new Date().getFullYear()} {siteConfig.author} · Built with Next.js
        </p>
        <div className="flex gap-4">
          <Link href="/feed.xml" className="transition hover:text-amber-400">
            RSS
          </Link>
          <Link href="/series" className="transition hover:text-violet-400">
            系列
          </Link>
          <a
            href={siteConfig.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-violet-400"
          >
            GitHub
          </a>
          <a
            href={`mailto:${siteConfig.links.email}`}
            className="transition hover:text-cyan-400"
          >
            联系
          </a>
        </div>
      </div>
    </footer>
  );
}
