import { useState } from "react";
import { assetUrl } from "../api/client";
import { uploadFile } from "../api/admin";

export function ImageUpload({
  value,
  onChange,
  label = "Image",
}: {
  value: string | null;
  onChange: (path: string) => void;
  label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const url = await uploadFile(file);
      onChange(url);
    } catch {
      setError("Upload failed. Try a JPG/PNG under 10MB.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="form-field">
      <label>{label}</label>
      {value && <img src={assetUrl(value) ?? undefined} alt="" style={{ maxWidth: 200, borderRadius: 6, marginBottom: 8 }} />}
      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      {uploading && <span>Uploading…</span>}
      {error && <span style={{ color: "#b3261e" }}>{error}</span>}
    </div>
  );
}
