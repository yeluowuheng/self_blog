import type { Metadata } from "next";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { AlbumDetailView } from "@/components/album/AlbumDetailView";

interface AlbumDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: AlbumDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `相册 #${id}`,
    description: "生活照片集",
  };
}

export default async function AlbumDetailPage({ params }: AlbumDetailPageProps) {
  const { id } = await params;
  const albumId = Number(id);

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <AuroraBackground showOrbs={false} />
        <div className="relative mx-auto max-w-5xl px-6 py-12 md:py-16" />
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        {Number.isNaN(albumId) ? (
          <p className="py-12 text-center text-muted-foreground">无效的相册 ID</p>
        ) : (
          <AlbumDetailView key={albumId} albumId={albumId} />
        )}
      </section>
    </>
  );
}
