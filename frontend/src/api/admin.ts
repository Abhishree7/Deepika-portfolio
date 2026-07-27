import { apiClient } from "./client";
import type {
  BlogPost,
  Conference,
  ContactInfo,
  Publication,
  SiteContent,
} from "./types";

export const login = async (email: string, password: string) =>
  (await apiClient.post<{ access_token: string; token_type: string }>("/api/auth/login", {
    email,
    password,
  })).data;

export const changePassword = async (currentPassword: string, newPassword: string) =>
  apiClient.put("/api/auth/password", {
    current_password: currentPassword,
    new_password: newPassword,
  });

export const getAdminHome = async () => (await apiClient.get<SiteContent>("/api/admin/home")).data;
export const updateHome = async (payload: Omit<SiteContent, "id">) =>
  (await apiClient.put<SiteContent>("/api/admin/home", payload)).data;

export const getAdminContact = async () =>
  (await apiClient.get<ContactInfo>("/api/admin/contact")).data;
export const updateContact = async (payload: Omit<ContactInfo, "id">) =>
  (await apiClient.put<ContactInfo>("/api/admin/contact", payload)).data;

export const getAdminPublications = async () =>
  (await apiClient.get<Publication[]>("/api/admin/publications")).data;
export const createPublication = async (payload: Omit<Publication, "id">) =>
  (await apiClient.post<Publication>("/api/admin/publications", payload)).data;
export const updatePublication = async (id: number, payload: Omit<Publication, "id">) =>
  (await apiClient.put<Publication>(`/api/admin/publications/${id}`, payload)).data;
export const deletePublication = async (id: number) =>
  apiClient.delete(`/api/admin/publications/${id}`);

export const getAdminConferences = async () =>
  (await apiClient.get<Conference[]>("/api/admin/conferences")).data;
export const createConference = async (payload: Omit<Conference, "id" | "images">) =>
  (await apiClient.post<Conference>("/api/admin/conferences", payload)).data;
export const updateConference = async (id: number, payload: Omit<Conference, "id" | "images">) =>
  (await apiClient.put<Conference>(`/api/admin/conferences/${id}`, payload)).data;
export const deleteConference = async (id: number) =>
  apiClient.delete(`/api/admin/conferences/${id}`);
export const addConferenceImage = async (
  conferenceId: number,
  filePath: string,
  caption: string,
) =>
  (
    await apiClient.post<Conference>(`/api/admin/conferences/${conferenceId}/images`, null, {
      params: { file_path: filePath, caption },
    })
  ).data;
export const deleteConferenceImage = async (conferenceId: number, imageId: number) =>
  (await apiClient.delete<Conference>(`/api/admin/conferences/${conferenceId}/images/${imageId}`))
    .data;

export const getAdminBlogPosts = async () =>
  (await apiClient.get<BlogPost[]>("/api/admin/blog")).data;
export const createBlogPost = async (payload: Omit<BlogPost, "id">) =>
  (await apiClient.post<BlogPost>("/api/admin/blog", payload)).data;
export const updateBlogPost = async (id: number, payload: Omit<BlogPost, "id">) =>
  (await apiClient.put<BlogPost>(`/api/admin/blog/${id}`, payload)).data;
export const deleteBlogPost = async (id: number) => apiClient.delete(`/api/admin/blog/${id}`);

export const uploadFile = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await apiClient.post<{ url: string }>("/api/admin/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.url;
};
