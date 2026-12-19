export interface User {
  id: string;
  username: string;
  email: string;
}

export interface Link {
  id: string;
  slug: string;
  shortUrl: string;
  originalUrl: string;
  clicks: number;
  createdAt: string;
}

export interface LinksPage {
  items: Link[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  username: string;
  confirmPassword: string;
}

export interface CreateLinkPayload {
  url: string;
  slug?: string;
}
