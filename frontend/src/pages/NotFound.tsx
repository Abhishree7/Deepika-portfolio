import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <section className="section">
      <div className="container">
        <p className="section-kicker">404</p>
        <h1 className="section-title">Page not found</h1>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </section>
  );
}
