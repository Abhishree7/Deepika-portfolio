import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type SubmitEvent } from "react";
import {
  addConferenceImage,
  createConference,
  deleteConference,
  deleteConferenceImage,
  getAdminConferences,
  updateConference,
  uploadFile,
} from "../api/admin";
import { assetUrl } from "../api/client";
import type { Conference, ConferenceType } from "../api/types";

const removeButtonStyle = {
  position: "absolute" as const,
  top: -6,
  right: -6,
  background: "#b3261e",
  color: "white",
  border: "none",
  borderRadius: "50%",
  width: 20,
  height: 20,
  cursor: "pointer",
};

const uploadTileStyle = {
  width: 90,
  height: 90,
  border: "1px dashed #ccc",
  borderRadius: 6,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  fontSize: 12,
  color: "#5c6270",
};

const emptyForm = {
  type: "poster" as ConferenceType,
  title: "",
  event_name: "",
  date: "",
  location: "",
  description: "",
  sort_order: 0,
  published: true,
};

export function ConferencesAdmin() {
  const queryClient = useQueryClient();
  const { data: conferences } = useQuery({
    queryKey: ["admin-conferences"],
    queryFn: getAdminConferences,
  });

  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploadingFor, setUploadingFor] = useState<number | null>(null);
  const [newImages, setNewImages] = useState<File[]>([]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-conferences"] });

  const createMutation = useMutation({
    mutationFn: createConference,
    onSuccess: async (created) => {
      for (const file of newImages) {
        const url = await uploadFile(file);
        await addConferenceImage(created.id, url, "");
      }
      invalidate();
      setEditingId(null);
      setNewImages([]);
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Omit<Conference, "id" | "images"> }) =>
      updateConference(id, payload),
    onSuccess: () => {
      invalidate();
      setEditingId(null);
    },
  });
  const deleteMutation = useMutation({ mutationFn: deleteConference, onSuccess: invalidate });
  const deleteImageMutation = useMutation({
    mutationFn: ({ conferenceId, imageId }: { conferenceId: number; imageId: number }) =>
      deleteConferenceImage(conferenceId, imageId),
    onSuccess: invalidate,
  });

  const startEdit = (conf?: Conference) => {
    if (conf) {
      setEditingId(conf.id);
      setForm({
        type: conf.type,
        title: conf.title,
        event_name: conf.event_name,
        date: conf.date ?? "",
        location: conf.location,
        description: conf.description,
        sort_order: conf.sort_order,
        published: conf.published,
      });
    } else {
      setEditingId("new");
      setForm(emptyForm);
      setNewImages([]);
    }
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload = {
      type: form.type,
      title: form.title,
      event_name: form.event_name,
      date: form.date || null,
      location: form.location,
      description: form.description,
      sort_order: Number(form.sort_order),
      published: form.published,
    };
    if (editingId === "new") {
      createMutation.mutate(payload);
    } else if (typeof editingId === "number") {
      updateMutation.mutate({ id: editingId, payload });
    }
  };

  const handleImageUpload = async (conferenceId: number, file: File) => {
    setUploadingFor(conferenceId);
    try {
      const url = await uploadFile(file);
      await addConferenceImage(conferenceId, url, "");
      invalidate();
    } finally {
      setUploadingFor(null);
    }
  };

  return (
    <div>
      <h1>Conferences</h1>

      {editingId === null && (
        <button className="btn btn-primary" onClick={() => startEdit()}>
          + Add item
        </button>
      )}

      {editingId !== null && (
        <form className="card" style={{ margin: "20px 0" }} onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="type">Type</label>
            <select
              id="type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as ConferenceType })}
            >
              <option value="poster">Poster</option>
              <option value="oral">Oral presentation</option>
              <option value="attended">Conference attended</option>
            </select>
          </div>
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
            <label htmlFor="event_name">Event name</label>
            <input
              id="event_name"
              value={form.event_name}
              onChange={(e) => setForm({ ...form, event_name: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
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

          <div className="form-field">
            <label>Images</label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
              {editingId === "new" &&
                newImages.map((file, index) => (
                  <div key={index} style={{ position: "relative" }}>
                    <img
                      src={URL.createObjectURL(file)}
                      alt=""
                      style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 6 }}
                    />
                    <button
                      type="button"
                      onClick={() => setNewImages((prev) => prev.filter((_, i) => i !== index))}
                      style={removeButtonStyle}
                    >
                      ×
                    </button>
                  </div>
                ))}

              {typeof editingId === "number" &&
                conferences
                  ?.find((c) => c.id === editingId)
                  ?.images.map((img) => (
                    <div key={img.id} style={{ position: "relative" }}>
                      <img
                        src={assetUrl(img.file_path) ?? undefined}
                        alt=""
                        style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 6 }}
                      />
                      <button
                        type="button"
                        onClick={() => deleteImageMutation.mutate({ conferenceId: editingId, imageId: img.id })}
                        style={removeButtonStyle}
                      >
                        ×
                      </button>
                    </div>
                  ))}

              <label style={uploadTileStyle}>
                {uploadingFor === editingId ? "…" : "+ Image"}
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (editingId === "new") {
                      setNewImages((prev) => [...prev, file]);
                    } else if (typeof editingId === "number") {
                      handleImageUpload(editingId, file);
                    }
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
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
        {conferences?.map((conf) => (
          <div key={conf.id} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
              <div>
                <span style={{ textTransform: "uppercase", fontSize: 12, color: "#b8903f", fontWeight: 700 }}>
                  {conf.type}
                </span>
                <div>
                  <strong>{conf.title}</strong>
                  {!conf.published && <span style={{ color: "#b3261e", marginLeft: 8 }}>Draft</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-outline" onClick={() => startEdit(conf)}>
                  Edit
                </button>
                <button className="btn btn-outline" onClick={() => deleteMutation.mutate(conf.id)}>
                  Delete
                </button>
              </div>
            </div>

            {editingId !== conf.id && (
              <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
                {conf.images.map((img) => (
                  <div key={img.id} style={{ position: "relative" }}>
                    <img
                      src={assetUrl(img.file_path) ?? undefined}
                      alt=""
                      style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 6 }}
                    />
                    <button
                      onClick={() => deleteImageMutation.mutate({ conferenceId: conf.id, imageId: img.id })}
                      style={removeButtonStyle}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <label style={uploadTileStyle}>
                  {uploadingFor === conf.id ? "…" : "+ Image"}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(conf.id, file);
                    }}
                  />
                </label>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
