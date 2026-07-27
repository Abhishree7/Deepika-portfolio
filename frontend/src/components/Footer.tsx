import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p>Dr. Potluri Jaya Deepika</p>
        <p className={styles.muted}>Health care · Storytelling · Community</p>
      </div>
    </footer>
  );
}
