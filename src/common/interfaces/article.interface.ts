import { ArticleStatus } from "../enums/article-status.enum";

export interface Article {
  id: string;
  title: string;
  content: string;
  status: ArticleStatus;
  authorId: string | null;
  categoryId: string | null;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface CreateArticleDto {
  title: string;
  content: string;
  status?: ArticleStatus;
  authorId?: string | null;
  categoryId?: string | null;
  tags?: string[];
}

export interface UpdateArticleDto {
  title?: string;
  content?: string;
  status?: ArticleStatus;
  authorId?: string | null;
  categoryId?: string | null;
  tags?: string[];
}

export interface ArticleResponse {
  id: string;
  title: string;
  content: string;
  status: ArticleStatus;
  authorId: string | null;
  categoryId: string | null;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ArticleFilters {
  status?: ArticleStatus;
  categoryId?: string;
  tag?: string;
}