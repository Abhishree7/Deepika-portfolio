import { useQuery } from "@tanstack/react-query";
import { getContact } from "../api/public";
import styles from "./Contact.module.css";

export function Contact() {
  const { data: contact } = useQuery({ queryKey: ["contact"], queryFn: getContact });

  const hasAny = contact && (contact.email || contact.phone || contact.address);

  return (
    <section className="section">
      <div className="container">
        <p className="section-kicker">Contact</p>
        <h1 className="section-title">Get in touch</h1>

        {!hasAny && <p className="empty-state">Contact details coming soon.</p>}

        {hasAny && (
        <div className={`card ${styles.card}`}>
          {contact?.email && (
            <div className={styles.row}>
              <span className={styles.label}>Email</span>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </div>
          )}
          {contact?.phone && (
            <div className={styles.row}>
              <span className={styles.label}>Phone</span>
              <a href={`tel:${contact.phone}`}>{contact.phone}</a>
            </div>
          )}
          {contact?.address && (
            <div className={styles.row}>
              <span className={styles.label}>Location</span>
              <span>{contact.address}</span>
            </div>
          )}
          {contact?.linkedin_url && (
            <div className={styles.row}>
              <span className={styles.label}>LinkedIn</span>
              <a href={contact.linkedin_url} target="_blank" rel="noreferrer">
                {contact.linkedin_url}
              </a>
            </div>
          )}
          {contact?.other_links?.map((link) => (
            <div className={styles.row} key={link.url}>
              <span className={styles.label}>{link.label}</span>
              <a href={link.url} target="_blank" rel="noreferrer">
                {link.url}
              </a>
            </div>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
