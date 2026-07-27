import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type SubmitEvent } from "react";
import { getAdminContact, updateContact } from "../api/admin";

export function ContactEditor() {
  const queryClient = useQueryClient();
  const { data: contact } = useQuery({ queryKey: ["admin-contact"], queryFn: getAdminContact });

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [otherLinksText, setOtherLinksText] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!contact) return;
    setEmail(contact.email);
    setPhone(contact.phone);
    setAddress(contact.address);
    setLinkedinUrl(contact.linkedin_url ?? "");
    setOtherLinksText(contact.other_links.map((l) => `${l.label} | ${l.url}`).join("\n"));
  }, [contact]);

  const mutation = useMutation({
    mutationFn: updateContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-contact"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const otherLinks = otherLinksText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, url] = line.split("|").map((s) => s.trim());
        return { label: label ?? "", url: url ?? "" };
      })
      .filter((l) => l.url);

    mutation.mutate({
      email,
      phone,
      address,
      linkedin_url: linkedinUrl || null,
      other_links: otherLinks,
    });
  };

  return (
    <div>
      <h1>Contact info</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="address">Location</label>
          <input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="linkedin">LinkedIn URL</label>
          <input id="linkedin" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="other">Other links (one per line, "Label | URL")</label>
          <textarea id="other" value={otherLinksText} onChange={(e) => setOtherLinksText(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : "Save changes"}
        </button>
        {saved && <span style={{ marginLeft: 12, color: "#2c4272" }}>Saved</span>}
      </form>
    </div>
  );
}
