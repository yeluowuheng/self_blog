import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypePrettyCode from "rehype-pretty-code";
import { mdxHeadingComponents } from "@/components/blog/mdx-heading-components";
import { cn } from "@/lib/utils";

interface MDXContentProps {
  source: string;
}

function PostImage({ src, alt }: { src?: string; alt?: string }) {
  if (!src) return null;

  return (
    <figure className="my-10 not-prose">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt ?? ""}
        loading="lazy"
        className={cn(
          "mx-auto w-full max-w-3xl rounded-2xl border border-white/10",
          "shadow-[0_8px_32px_rgba(0,0,0,0.25)]"
        )}
      />
      {alt && (
        <figcaption className="mt-3 text-center text-sm text-muted-foreground">
          {alt}
        </figcaption>
      )}
    </figure>
  );
}

export async function MDXContent({ source }: MDXContentProps) {
  const { content } = await compileMDX({
    source,
    components: {
      img: PostImage,
      ...mdxHeadingComponents,
    },
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          [
            rehypePrettyCode,
            {
              theme: "github-dark",
              keepBackground: false,
            },
          ],
        ],
      },
    },
  });

  return (
    <div className="prose prose-neutral dark:prose-invert prose-headings:scroll-mt-24 prose-a:text-violet-400 prose-pre:bg-transparent prose-img:rounded-2xl max-w-none">
      {content}
    </div>
  );
}
