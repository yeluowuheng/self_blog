import { redirect } from "next/navigation";
import { getAllSlugs } from "@/lib/posts";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export default async function BlogSlugRedirect({ params }: PageProps) {
  const { slug } = await params;
  redirect(`/posts/${slug}`);
}
