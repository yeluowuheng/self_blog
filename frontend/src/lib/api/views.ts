import { apiGet, apiPost } from "@/lib/api/client";
import type { PostViewData } from "@/types/api";

export async function fetchPostViews(slug: string) {
  return apiGet<PostViewData>(`/posts/${slug}/views`);
}

export async function incrementPostViews(slug: string) {
  return apiPost<PostViewData>(`/posts/${slug}/views`);
}
