import { useQuery } from "@tanstack/react-query";
import { getHome } from "../api/public";
import heroBanner from "../assets/hero-banner.jpg";
import { useReveal } from "../hooks/useReveal";
import styles from "./Home.module.css";

export function Home() {
  const { data: home } = useQuery({ queryKey: ["home"], queryFn: getHome });
  const revealRef = useReveal<HTMLDivElement>();

  return (
    <div>
      <div className={styles.hero}>
        <img src={heroBanner} alt="Health care, storytelling, community" className={styles.heroImg} />
      </div>

      <section className="section">
        <div className={`container reveal ${styles.introRow}`} ref={revealRef}>
          <div>
            <p className="section-kicker">Welcome</p>
            <h1 className={styles.name}>{home?.full_name || "Dr. Potluri Jaya Deepika"}</h1>
            {home?.credentials && <p className={styles.credentials}>{home.credentials}</p>}
            {home?.tagline && <p className={styles.tagline}>{home.tagline}</p>}
            {home?.welcome_text && <p className={styles.welcome}>{home.welcome_text}</p>}
          </div>
        </div>
      </section>

      {!!home?.areas_of_interest?.length && (
        <section className={`section ${styles.areasSection}`}>
          <div className="container">
            <p className="section-kicker">Areas of interest</p>
            <h2 className="section-title">What guides my work</h2>
            <div className={styles.areasGrid}>
              {home.areas_of_interest.map((area) => (
                <div key={area} className={`card ${styles.areaCard}`}>
                  {area}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
