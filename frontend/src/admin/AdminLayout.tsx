import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import styles from "./AdminLayout.module.css";

const links = [
  { to: "/admin", label: "Home content", end: true },
  { to: "/admin/publications", label: "Publications" },
  { to: "/admin/conferences", label: "Conferences" },
  { to: "/admin/blog", label: "Blog" },
  { to: "/admin/contact", label: "Contact" },
  { to: "/admin/settings", label: "Account settings" },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <p className={styles.brand}>Admin</p>
        <nav className={styles.nav}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <button
          className={styles.logout}
          onClick={() => {
            logout();
            navigate("/admin/login");
          }}
        >
          Log out
        </button>
      </aside>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
