import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { getBlogPosts } from "../api/public";
import type { BlogPostType } from "../api/types";
import styles from "./Blog.module.css";

const FILTERS: { value: BlogPostType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "case", label: "Clinical cases" },
  { value: "healing_story", label: "Stories of healing" },
];

export function Blog() {
  const [active, setActive] = useState<BlogPostType | "all">("all");
  const { data: posts, isLoading } = useQuery({
    queryKey: ["blog", active],
    queryFn: () => getBlogPosts(active === "all" ? undefined : active),
  });

  return (
    <section className="section">
      <div className="container">
        <p className="section-kicker">Blog</p>
        <h1 className="section-title">Clinical cases &amp; stories of healing</h1>

        <div className={`pill-tabs ${styles.tabs}`}>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`pill-tab ${active === f.value ? "active" : ""}`}
              onClick={() => setActive(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {isLoading && <p className="empty-state">Loading…</p>}
        {!isLoading && !posts?.length && <p className="empty-state">No posts yet. Check back soon.</p>}

        <div className={styles.grid}>
          {posts?.map((post) => (
            <Link to={`/blog/${post.slug}`} key={post.id} className={`card ${styles.card}`}>
              <span className={styles.badge}>
                {post.type === "case" ? "Clinical case" : "Story of healing"}
              </span>
              <h3 className={styles.title}>{post.title}</h3>
              {post.published_at && (
                <p className={styles.date}>
                  {new Date(post.published_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
