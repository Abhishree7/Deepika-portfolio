import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type SubmitEvent } from "react";
import { getAdminHome, updateHome } from "../api/admin";
import { ImageUpload } from "./ImageUpload";

export function HomeEditor() {
  const queryClient = useQueryClient();
  const { data: home } = useQuery({ queryKey: ["admin-home"], queryFn: getAdminHome });

  const [fullName, setFullName] = useState("");
  const [credentials, setCredentials] = useState("");
  const [tagline, setTagline] = useState("");
  const [welcomeText, setWelcomeText] = useState("");
  const [areasText, setAreasText] = useState("");
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!home) return;
    setFullName(home.full_name);
    setCredentials(home.credentials);
    setTagline(home.tagline);
    setWelcomeText(home.welcome_text);
    setAreasText(home.areas_of_interest.join("\n"));
    setHeroImage(home.hero_image);
  }, [home]);

  const mutation = useMutation({
    mutationFn: updateHome,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-home"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    mutation.mutate({
      full_name: fullName,
      credentials,
      tagline,
      welcome_text: welcomeText,
      areas_of_interest: areasText.split("\n").map((s) => s.trim()).filter(Boolean),
      hero_image: heroImage,
    });
  };

  return (
    <div>
      <h1>Home content</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="full_name">Full name</label>
          <input id="full_name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="credentials">Credentials</label>
          <input id="credentials" value={credentials} onChange={(e) => setCredentials(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="tagline">Tagline</label>
          <input id="tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="welcome">Welcome text</label>
          <textarea id="welcome" value={welcomeText} onChange={(e) => setWelcomeText(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="areas">Areas of interest (one per line)</label>
          <textarea id="areas" value={areasText} onChange={(e) => setAreasText(e.target.value)} />
        </div>
        <ImageUpload value={heroImage} onChange={setHeroImage} label="Hero image (optional)" />
        <button className="btn btn-primary" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : "Save changes"}
        </button>
        {saved && <span style={{ marginLeft: 12, color: "#2c4272" }}>Saved</span>}
      </form>
    </div>
  );
}
