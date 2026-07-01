import { apiGet, apiPost } from "@/lib/api/client";
import type { MessageItem, MessageSubmitResult, PageResult } from "@/types/api";

export async function fetchMessages(page = 1, size = 20) {
  return apiGet<PageResult<MessageItem>>(`/messages?page=${page}&size=${size}`);
}

export async function createMessage(data: { nickname: string; content: string }) {
  return apiPost<MessageSubmitResult, typeof data>("/messages", data);
}
