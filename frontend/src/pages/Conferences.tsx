import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { assetUrl } from "../api/client";
import { getConferences } from "../api/public";
import type { ConferenceType } from "../api/types";
import styles from "./Conferences.module.css";

const TABS: { value: ConferenceType; label: string }[] = [
  { value: "poster", label: "Posters" },
  { value: "oral", label: "Oral presentations" },
  { value: "attended", label: "Conferences attended" },
];

export function Conferences() {
  const [active, setActive] = useState<ConferenceType>("poster");
  const { data: items, isLoading } = useQuery({
    queryKey: ["conferences", active],
    queryFn: () => getConferences(active),
  });

  return (
    <section className="section">
      <div className="container">
        <p className="section-kicker">Conferences</p>
        <h1 className="section-title">Presentations &amp; attendance</h1>

        <div className={`pill-tabs ${styles.tabs}`}>
          {TABS.map((tab) => (
            <button
              key={tab.value}
              className={`pill-tab ${active === tab.value ? "active" : ""}`}
              onClick={() => setActive(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading && <p className="empty-state">Loading…</p>}
        {!isLoading && !items?.length && (
          <p className="empty-state">Nothing to show here yet.</p>
        )}

        <div className={styles.list}>
          {items?.map((item) => (
            <article key={item.id} className={`card ${styles.item}`}>
              <div className={styles.itemHeader}>
                <h3 className={styles.itemTitle}>{item.title}</h3>
                {item.date && (
                  <span className={styles.date}>
                    {new Date(item.date).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                )}
              </div>
              {(item.event_name || item.location) && (
                <p className={styles.meta}>
                  {[item.event_name, item.location].filter(Boolean).join(" · ")}
                </p>
              )}
              {item.description && <p className={styles.description}>{item.description}</p>}
              {!!item.images.length && (
                <div className={styles.images}>
                  {item.images.map((img) => (
                    <img key={img.id} src={assetUrl(img.file_path) ?? undefined} alt={img.caption} />
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
