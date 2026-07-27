import { NavLink } from "react-router-dom";
import styles from "./Navbar.module.css";

const links = [
  { to: "/", label: "Home" },
  { to: "/research", label: "Research" },
  { to: "/conferences", label: "Conferences" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <NavLink to="/" className={styles.brand}>
          Dr. Potluri Jaya Deepika
        </NavLink>
        <nav className={styles.nav}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
          <NavLink to="/admin" className={styles.loginLink}>
            Log in
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
