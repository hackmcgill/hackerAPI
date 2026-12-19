import { createFileRoute, Link } from "@tanstack/react-router";
import type { AuthUser } from "@hackerapi/shared";
import { getCurrentUserFn } from "../lib/auth";

export const Route = createFileRoute("/")({
    loader: () => getCurrentUserFn(),
    component: Index,
});

function Index() {
    const user = Route.useLoaderData() as AuthUser | null;

    return (
        <main className="page">
            <section className="hero">
                <div className="hero-copy">
                    <p className="eyebrow">Hackboard Ops</p>
                    <h1>Run the event like a cockpit.</h1>
                    <p className="lede">
                        Track check-ins, review queues, and sponsor touchpoints
                        from a single command center.
                    </p>
                    <div className="cta-row">
                        {user ? (
                            <Link className="btn btn-primary" to="/dashboard">
                                Continue to dashboard
                            </Link>
                        ) : (
                            <Link className="btn btn-primary" to="/login">
                                Sign in
                            </Link>
                        )}
                        <Link className="btn btn-ghost" to="/dashboard">
                            Preview the dashboard
                        </Link>
                    </div>
                </div>
                <div className="hero-card">
                    <div className="hero-card__header">
                        <span className="pill">Live Pulse</span>
                        <span className="muted">Today</span>
                    </div>
                    <div className="hero-card__metrics">
                        <div>
                            <p className="metric-label">Checked in</p>
                            <p className="metric-value">312</p>
                        </div>
                        <div>
                            <p className="metric-label">Review backlog</p>
                            <p className="metric-value">47</p>
                        </div>
                        <div>
                            <p className="metric-label">Sponsor tasks</p>
                            <p className="metric-value">9</p>
                        </div>
                    </div>
                    <div className="hero-card__footer">
                        <p className="muted">Auto-refreshes every 60s</p>
                    </div>
                </div>
            </section>
            <section className="grid">
                <article className="panel">
                    <h3>Review readiness</h3>
                    <p className="muted">
                        Flagged applications, reviewer load, and automatic
                        re-balancing.
                    </p>
                </article>
                <article className="panel">
                    <h3>On-site flow</h3>
                    <p className="muted">
                        QR check-in, badge printing, and incident response
                        routing.
                    </p>
                </article>
                <article className="panel">
                    <h3>Sponsor ops</h3>
                    <p className="muted">
                        Track booth traffic and concierge requests in one queue.
                    </p>
                </article>
            </section>
        </main>
    );
}
