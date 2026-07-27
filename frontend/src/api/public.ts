import { apiClient } from "./client";
import type {
  BlogPost,
  BlogPostType,
  Conference,
  ConferenceType,
  ContactInfo,
  Publication,
  SiteContent,
} from "./types";

export const getHome = async () => (await apiClient.get<SiteContent>("/api/public/home")).data;

export const getPublications = async () =>
  (await apiClient.get<Publication[]>("/api/public/publications")).data;

export const getConferences = async (type?: ConferenceType) =>
  (
    await apiClient.get<Conference[]>("/api/public/conferences", {
      params: type ? { type } : undefined,
    })
  ).data;

export const getBlogPosts = async (type?: BlogPostType) =>
  (
    await apiClient.get<BlogPost[]>("/api/public/blog", {
      params: type ? { type } : undefined,
    })
  ).data;

export const getBlogPost = async (slug: string) =>
  (await apiClient.get<BlogPost>(`/api/public/blog/${slug}`)).data;

export const getContact = async () => (await apiClient.get<ContactInfo>("/api/public/contact")).data;
