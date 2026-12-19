import { Link } from "@tanstack/react-router";

import "./Header.css";

export default function Header() {
    return (
        <header className="header">
            <div className="brand">
                <span className="brand-dot" />
                <Link className="brand-link" to="/">
                    Hackboard
                </Link>
                <span className="brand-tag">Ops Console</span>
            </div>
            <nav className="nav-links">
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/login">Sign in</Link>
            </nav>
        </header>
    );
}
