import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type SubmitEvent } from "react";
import { createBlogPost, deleteBlogPost, getAdminBlogPosts, updateBlogPost } from "../api/admin";
import type { BlogPost, BlogPostType } from "../api/types";
import { ImageUpload } from "./ImageUpload";

const slugify = (title: string) =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const emptyForm = {
  type: "case" as BlogPostType,
  title: "",
  slug: "",
  body: "",
  cover_image: null as string | null,
  published_at: "",
  published: true,
};

export function BlogAdmin() {
  const queryClient = useQueryClient();
  const { data: posts } = useQuery({ queryKey: ["admin-blog"], queryFn: getAdminBlogPosts });

  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-blog"] });

  const createMutation = useMutation({
    mutationFn: createBlogPost,
    onSuccess: () => {
      invalidate();
      setEditingId(null);
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Omit<BlogPost, "id"> }) =>
      updateBlogPost(id, payload),
    onSuccess: () => {
      invalidate();
      setEditingId(null);
    },
  });
  const deleteMutation = useMutation({ mutationFn: deleteBlogPost, onSuccess: invalidate });

  const startEdit = (post?: BlogPost) => {
    if (post) {
      setEditingId(post.id);
      setSlugTouched(true);
      setForm({
        type: post.type,
        title: post.title,
        slug: post.slug,
        body: post.body,
        cover_image: post.cover_image,
        published_at: post.published_at ? post.published_at.slice(0, 10) : "",
        published: post.published,
      });
    } else {
      setEditingId("new");
      setSlugTouched(false);
      setForm(emptyForm);
    }
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload = {
      type: form.type,
      title: form.title,
      slug: form.slug || slugify(form.title),
      body: form.body,
      cover_image: form.cover_image,
      published_at: form.published_at ? new Date(form.published_at).toISOString() : null,
      published: form.published,
    };
    if (editingId === "new") {
      createMutation.mutate(payload);
    } else if (typeof editingId === "number") {
      updateMutation.mutate({ id: editingId, payload });
    }
  };

  return (
    <div>
      <h1>Blog</h1>

      {editingId === null && (
        <button className="btn btn-primary" onClick={() => startEdit()}>
          + Add post
        </button>
      )}

      {editingId !== null && (
        <form className="card" style={{ margin: "20px 0" }} onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="type">Type</label>
            <select
              id="type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as BlogPostType })}
            >
              <option value="case">Clinical case</option>
              <option value="healing_story">Story of healing</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                setForm((f) => ({
                  ...f,
                  title,
                  slug: slugTouched ? f.slug : slugify(title),
                }));
              }}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="slug">Slug</label>
            <input
              id="slug"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm({ ...form, slug: e.target.value });
              }}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="body">Body (Markdown)</label>
            <textarea
              id="body"
              style={{ minHeight: 220 }}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
            />
          </div>
          <ImageUpload
            value={form.cover_image}
            onChange={(url) => setForm({ ...form, cover_image: url })}
            label="Cover image"
          />
          <div className="form-field">
            <label htmlFor="published_at">Published date</label>
            <input
              id="published_at"
              type="date"
              value={form.published_at}
              onChange={(e) => setForm({ ...form, published_at: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />{" "}
              Published
            </label>
          </div>
          <button className="btn btn-primary" type="submit">
            Save
          </button>{" "}
          <button className="btn btn-outline" type="button" onClick={() => setEditingId(null)}>
            Cancel
          </button>
        </form>
      )}

      <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 12 }}>
        {posts?.map((post) => (
          <div key={post.id} className="card" style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
            <div>
              <span style={{ textTransform: "uppercase", fontSize: 12, color: "#b8903f", fontWeight: 700 }}>
                {post.type === "case" ? "Clinical case" : "Story of healing"}
              </span>
              <div>
                <strong>{post.title}</strong>
                {!post.published && <span style={{ color: "#b3261e", marginLeft: 8 }}>Draft</span>}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-outline" onClick={() => startEdit(post)}>
                Edit
              </button>
              <button className="btn btn-outline" onClick={() => deleteMutation.mutate(post.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
