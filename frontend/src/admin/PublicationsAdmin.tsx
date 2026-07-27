import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type SubmitEvent } from "react";
import {
  createPublication,
  deletePublication,
  getAdminPublications,
  updatePublication,
} from "../api/admin";
import type { Publication } from "../api/types";

const emptyForm = {
  title: "",
  description: "",
  url: "",
  year: "",
  sort_order: 0,
  published: true,
};

export function PublicationsAdmin() {
  const queryClient = useQueryClient();
  const { data: publications } = useQuery({
    queryKey: ["admin-publications"],
    queryFn: getAdminPublications,
  });

  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const [form, setForm] = useState(emptyForm);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-publications"] });

  const createMutation = useMutation({
    mutationFn: createPublication,
    onSuccess: () => {
      invalidate();
      setEditingId(null);
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Omit<Publication, "id"> }) =>
      updatePublication(id, payload),
    onSuccess: () => {
      invalidate();
      setEditingId(null);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deletePublication,
    onSuccess: invalidate,
  });

  const startEdit = (pub?: Publication) => {
    if (pub) {
      setEditingId(pub.id);
      setForm({
        title: pub.title,
        description: pub.description,
        url: pub.url ?? "",
        year: pub.year?.toString() ?? "",
        sort_order: pub.sort_order,
        published: pub.published,
      });
    } else {
      setEditingId("new");
      setForm(emptyForm);
    }
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      url: form.url || null,
      year: form.year ? Number(form.year) : null,
      sort_order: Number(form.sort_order),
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
      <h1>Publications</h1>

      {editingId === null && (
        <button className="btn btn-primary" onClick={() => startEdit()}>
          + Add publication
        </button>
      )}

      {editingId !== null && (
        <form className="card" style={{ margin: "20px 0" }} onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="description">Description / venue notes</label>
            <textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="url">External link</label>
            <input id="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="year">Year</label>
            <input
              id="year"
              type="number"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="sort_order">Sort order</label>
            <input
              id="sort_order"
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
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
        {publications?.map((pub) => (
          <div key={pub.id} className="card" style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
            <div>
              <strong>{pub.title}</strong> {pub.year && <span>({pub.year})</span>}
              {!pub.published && <span style={{ color: "#b3261e", marginLeft: 8 }}>Draft</span>}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-outline" onClick={() => startEdit(pub)}>
                Edit
              </button>
              <button className="btn btn-outline" onClick={() => deleteMutation.mutate(pub.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
