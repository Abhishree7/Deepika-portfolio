export interface SiteContent {
  id: number;
  full_name: string;
  credentials: string;
  tagline: string;
  welcome_text: string;
  areas_of_interest: string[];
  hero_image: string | null;
}

export interface Publication {
  id: number;
  title: string;
  description: string;
  url: string | null;
  year: number | null;
  sort_order: number;
  published: boolean;
}

export type ConferenceType = "poster" | "oral" | "attended";

export interface ConferenceImage {
  id: number;
  file_path: string;
  caption: string;
  sort_order: number;
}

export interface Conference {
  id: number;
  type: ConferenceType;
  title: string;
  event_name: string;
  date: string | null;
  location: string;
  description: string;
  sort_order: number;
  published: boolean;
  images: ConferenceImage[];
}

export type BlogPostType = "case" | "healing_story";

export interface BlogPost {
  id: number;
  type: BlogPostType;
  title: string;
  slug: string;
  body: string;
  cover_image: string | null;
  published_at: string | null;
  published: boolean;
}

export interface ContactInfo {
  id: number;
  email: string;
  phone: string;
  address: string;
  linkedin_url: string | null;
  other_links: { label: string; url: string }[];
}
