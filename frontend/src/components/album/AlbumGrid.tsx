"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Camera, MapPin, Images } from "lucide-react";
import { fetchAlbums } from "@/lib/api/albums";
import type { AlbumItem } from "@/types/api";
import { ApiError } from "@/types/api";
import { GlowCard } from "@/components/effects/GlowCard";
import { formatDate } from "@/lib/utils";

export function AlbumGrid() {
  const [albums, setAlbums] = useState<AlbumItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAlbums(1, 24)
      .then((data) => setAlbums(data.records))
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "加载失败");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="py-12 text-center text-muted-foreground">加载中...</p>;
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <Camera className="mx-auto mb-4 h-10 w-10 text-muted-foreground/40" />
        <p className="text-muted-foreground">{error}</p>
        <p className="mt-2 text-sm text-muted-foreground">请确认后端已启动</p>
      </div>
    );
  }

  if (albums.length === 0) {
    return (
      <div className="py-12 text-center">
        <Camera className="mx-auto mb-4 h-10 w-10 text-muted-foreground/40" />
        <p className="text-muted-foreground">还没有相册，先去后台添加吧</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {albums.map((album, i) => (
        <motion.div
          key={album.id}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: i * 0.06 }}
        >
          <Link href={`/album/${album.id}`} className="block">
            <GlowCard as="article" className="h-full overflow-hidden p-0">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={album.coverUrl}
                  alt={album.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-lg font-semibold text-white">{album.title}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-white/80">
                    {album.takenAt && <span>{formatDate(album.takenAt)}</span>}
                    {album.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {album.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Images className="h-3 w-3" />
                      {album.photoCount} 张
                    </span>
                  </div>
                </div>
              </div>
              {album.description && (
                <p className="line-clamp-2 p-4 pt-3 text-sm text-muted-foreground">
                  {album.description}
                </p>
              )}
            </GlowCard>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
