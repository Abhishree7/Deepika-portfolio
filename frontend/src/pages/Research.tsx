import { useQuery } from "@tanstack/react-query";
import { getPublications } from "../api/public";
import styles from "./Research.module.css";

export function Research() {
  const { data: publications, isLoading } = useQuery({
    queryKey: ["publications"],
    queryFn: getPublications,
  });

  return (
    <section className="section">
      <div className="container">
        <p className="section-kicker">Research</p>
        <h1 className="section-title">Publications</h1>

        {isLoading && <p className="empty-state">Loading publications…</p>}
        {!isLoading && !publications?.length && (
          <p className="empty-state">Publications will appear here soon.</p>
        )}

        <div className={styles.list}>
          {publications?.map((pub) => (
            <article key={pub.id} className={`card ${styles.item}`}>
              <div className={styles.itemHeader}>
                <h3 className={styles.itemTitle}>{pub.title}</h3>
                {pub.year && <span className={styles.year}>{pub.year}</span>}
              </div>
              {pub.description && <p className={styles.description}>{pub.description}</p>}
              {pub.url && (
                <a href={pub.url} target="_blank" rel="noreferrer" className={styles.link}>
                  View publication →
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
