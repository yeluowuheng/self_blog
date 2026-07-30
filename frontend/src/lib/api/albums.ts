import { apiGet } from "@/lib/api/client";
import type { AlbumDetail, AlbumItem, PageResult } from "@/types/api";

export async function fetchAlbums(page = 1, size = 12) {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  return apiGet<PageResult<AlbumItem>>(`/albums?${query}`);
}

export async function fetchAlbum(id: number) {
  return apiGet<AlbumDetail>(`/albums/${id}`);
}
