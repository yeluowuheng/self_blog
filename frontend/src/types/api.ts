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

export interface AlbumPhotoItem {
  id: number;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
}

export interface AlbumItem {
  id: number;
  title: string;
  description: string | null;
  coverUrl: string;
  location: string | null;
  takenAt: string | null;
  sortOrder: number;
  createdAt: string;
  photoCount: number;
}

export interface AlbumDetail extends Omit<AlbumItem, "photoCount"> {
  photos: AlbumPhotoItem[];
}

export interface AlbumPhotoInput {
  imageUrl: string;
  caption?: string;
  sortOrder?: number;
}

export interface AdminAlbumInput {
  title: string;
  description?: string;
  coverUrl: string;
  location?: string;
  takenAt?: string;
  sortOrder?: number;
  photos?: AlbumPhotoInput[];
}

export class ApiError extends Error {
  code: number;

  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}
