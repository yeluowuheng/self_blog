export interface ApiResult<T> {
  code: number;
  message: string;
  data: T;
}

export interface PageResult<T> {
  records: T[];
  total: number;
  page: number;
  size: number;
}

export interface MessageItem {
  id: number;
  nickname: string;
  content: string;
  createdAt: string;
}

export interface MessageSubmitResult {
  message: string;
}

export interface AdminLoginResult {
  token: string;
  expiresInHours: number;
}

export interface AdminMessageItem extends MessageItem {
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export interface PostViewData {
  slug: string;
  viewCount: number;
}

export class ApiError extends Error {
  code: number;

  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}
