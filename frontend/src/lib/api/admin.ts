import { apiPost } from "@/lib/api/client";
import { apiGetAuth, apiPatchAuth, apiPostAuth, apiPutAuth, apiDeleteAuth } from "@/lib/api/admin-client";
import type { AdminMessageItem, AdminLoginResult, AlbumDetail, AlbumItem, AdminAlbumInput, PageResult, PostViewData } from "@/types/api";

export type MessageStatus = AdminMessageItem["status"];

export interface AdminMessageInput {
  nickname: string;
  content: string;
  status: MessageStatus;
}

export async function adminLogin(username: string, password: string) {
  return apiPost<AdminLoginResult, { username: string; password: string }>(
    "/admin/login",
    { username, password }
  );
}

export async function fetchAdminMessages(status?: string, page = 1, size = 20) {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  if (status) query.set("status", status);
  return apiGetAuth<PageResult<AdminMessageItem>>(`/admin/messages?${query}`);
}

export async function approveMessage(id: number) {
  return apiPatchAuth<AdminMessageItem>(`/admin/messages/${id}/approve`);
}

export async function rejectMessage(id: number) {
  return apiPatchAuth<AdminMessageItem>(`/admin/messages/${id}/reject`);
}

export async function fetchAdminMessage(id: number) {
  return apiGetAuth<AdminMessageItem>(`/admin/messages/${id}`);
}

export async function createAdminMessage(data: AdminMessageInput) {
  return apiPostAuth<AdminMessageItem, AdminMessageInput>("/admin/messages", data);
}

export async function updateAdminMessage(id: number, data: AdminMessageInput) {
  return apiPutAuth<AdminMessageItem, AdminMessageInput>(`/admin/messages/${id}`, data);
}

export async function deleteAdminMessage(id: number) {
  return apiDeleteAuth(`/admin/messages/${id}`);
}

export async function fetchAdminStats() {
  return apiGetAuth<AdminStatsData>("/admin/stats");
}

export async function fetchAdminViews() {
  return apiGetAuth<PostViewData[]>("/admin/views");
}

export async function fetchAdminAlbums(page = 1, size = 20) {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  return apiGetAuth<PageResult<AlbumItem>>(`/admin/albums?${query}`);
}

export async function fetchAdminAlbum(id: number) {
  return apiGetAuth<AlbumDetail>(`/admin/albums/${id}`);
}

export async function createAdminAlbum(data: AdminAlbumInput) {
  return apiPostAuth<AlbumDetail, AdminAlbumInput>("/admin/albums", data);
}

export async function updateAdminAlbum(id: number, data: AdminAlbumInput) {
  return apiPutAuth<AlbumDetail, AdminAlbumInput>(`/admin/albums/${id}`, data);
}

export async function deleteAdminAlbum(id: number) {
  return apiDeleteAuth(`/admin/albums/${id}`);
}

export interface AdminStatsData {
  pendingMessages: number;
  approvedMessages: number;
  rejectedMessages: number;
  totalViews: number;
}
