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
}

export interface Post extends PostMeta {
  content: string;
}
