export type PostCategory = "life" | "gaming" | "tech";

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  category: PostCategory;
  cover?: string;
  readingTime: string;
  draft?: boolean;
  series?: string;
  seriesOrder?: number;
  /** 仅搜索页需要：正文原文（列表页不传，避免体积膨胀） */
  content?: string;
}

export interface Post extends PostMeta {
  content: string;
}
