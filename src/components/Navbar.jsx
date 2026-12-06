import { NavLink, Link } from 'react-router-dom';

/** Top navigation bar shown on every page. */
export default function Navbar() {
  return (
    <nav className="app-navbar">
      <div className="container d-flex align-items-center justify-content-between">
        <Link to="/" className="brand">
          <span className="brand-logo"><i className="bi bi-file-earmark-check" /></span>
          <span>Resume<span className="brand-accent">IQ</span></span>
        </Link>
        <div className="d-flex gap-1">
          <NavLink to="/" end className="nav-pill">
            <i className="bi bi-lightning-charge" /> <span className="d-none d-sm-inline">Analyze</span>
          </NavLink>
          <NavLink to="/history" className="nav-pill">
            <i className="bi bi-clock-history" /> <span className="d-none d-sm-inline">History</span>
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
