"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import { fetchAlbum } from "@/lib/api/albums";
import type { AlbumDetail } from "@/types/api";
import { ApiError } from "@/types/api";
import { GlowCard } from "@/components/effects/GlowCard";
import { formatDate } from "@/lib/utils";

interface AlbumDetailViewProps {
  albumId: number;
}

export function AlbumDetailView({ albumId }: AlbumDetailViewProps) {
  const [album, setAlbum] = useState<AlbumDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchAlbum(albumId)
      .then((data) => {
        if (!cancelled) setAlbum(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "加载失败");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [albumId]);

  if (loading) {
    return <p className="py-12 text-center text-muted-foreground">加载中...</p>;
  }

  if (error || !album) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{error ?? "相册不存在"}</p>
        <Link href="/album" className="mt-4 inline-block text-sm text-violet-400 hover:text-violet-300">
          返回相册列表
        </Link>
      </div>
    );
  }

  return (
    <>
      <Link
        href="/album"
        className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        返回相册
      </Link>

      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">{album.title}</h1>
        {album.description && (
          <p className="mt-3 max-w-2xl text-muted-foreground">{album.description}</p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {album.takenAt && <span>{formatDate(album.takenAt)}</span>}
          {album.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {album.location}
            </span>
          )}
          <span>{album.photos.length} 张照片</span>
        </div>
      </div>

      {album.photos.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">这个相册还没有照片</p>
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {album.photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIndex(index)}
              className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left transition hover:border-white/20"
            >
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={photo.imageUrl}
                  alt={photo.caption ?? album.title}
                  fill
                  className="object-cover transition duration-300 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              {photo.caption && (
                <p className="px-4 py-3 text-sm text-muted-foreground">{photo.caption}</p>
              )}
            </button>
          ))}
        </div>
      )}

      {lightboxIndex !== null && album.photos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
        >
          <div onClick={(e) => e.stopPropagation()}>
            <GlowCard className="relative max-h-[90vh] max-w-4xl overflow-hidden p-0">
            <div className="relative max-h-[80vh] w-full">
              <Image
                src={album.photos[lightboxIndex].imageUrl}
                alt={album.photos[lightboxIndex].caption ?? album.title}
                width={1200}
                height={800}
                className="max-h-[80vh] w-auto object-contain"
              />
            </div>
            {album.photos[lightboxIndex].caption && (
              <p className="border-t border-white/10 px-6 py-4 text-sm text-muted-foreground">
                {album.photos[lightboxIndex].caption}
              </p>
            )}
            <div className="flex items-center justify-between border-t border-white/10 px-6 py-3">
              <button
                type="button"
                disabled={lightboxIndex === 0}
                onClick={() => setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
                className="text-sm text-violet-400 disabled:opacity-30"
              >
                上一张
              </button>
              <span className="text-sm text-muted-foreground">
                {lightboxIndex + 1} / {album.photos.length}
              </span>
              <button
                type="button"
                disabled={lightboxIndex === album.photos.length - 1}
                onClick={() =>
                  setLightboxIndex((i) =>
                    i !== null && i < album.photos.length - 1 ? i + 1 : i
                  )
                }
                className="text-sm text-violet-400 disabled:opacity-30"
              >
                下一张
              </button>
            </div>
          </GlowCard>
          </div>
        </div>
      )}
    </>
  );
}
