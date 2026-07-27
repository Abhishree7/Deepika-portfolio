import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import { useParams } from "react-router-dom";
import { assetUrl } from "../api/client";
import { getBlogPost } from "../api/public";
import styles from "./BlogPostPage.module.css";

export function BlogPostPage() {
  const { slug = "" } = useParams();
  const {
    data: post,
    isLoading,
    isError,
  } = useQuery({ queryKey: ["blog", slug], queryFn: () => getBlogPost(slug) });

  if (isLoading) {
    return (
      <section className="section">
        <div className="container">
          <p className="empty-state">Loading…</p>
        </div>
      </section>
    );
  }

  if (isError || !post) {
    return (
      <section className="section">
        <div className="container">
          <p className="empty-state">Post not found.</p>
        </div>
      </section>
    );
  }

  return (
    <article className="section">
      <div className={`container ${styles.container}`}>
        <span className={styles.badge}>
          {post.type === "case" ? "Clinical case" : "Story of healing"}
        </span>
        <h1 className={styles.title}>{post.title}</h1>
        {post.published_at && (
          <p className={styles.date}>
            {new Date(post.published_at).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        )}
        {post.cover_image && (
          <img src={assetUrl(post.cover_image) ?? undefined} alt={post.title} className={styles.cover} />
        )}
        <div className={styles.body}>
          <ReactMarkdown>{post.body}</ReactMarkdown>
        </div>
      </div>
    </article>
  );
}
