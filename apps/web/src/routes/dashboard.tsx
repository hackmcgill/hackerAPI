import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "@hackerapi/shared/convex";
import { logoutFn, requireAuth } from "../lib/auth";
import type { DashboardMetric, SessionData } from "@hackerapi/shared";

type ApiResponse<T> = {
    ok: boolean;
    message: string;
    data?: T;
};

export const Route = createFileRoute("/dashboard")({
    loader: async () => requireAuth(),
    component: Dashboard,
});

const fallbackMetrics: DashboardMetric[] = [
    { label: "Check-in velocity", value: "32/hr", hint: "Peak 10:30" },
    { label: "Review backlog", value: 47, hint: "Auto-balancing in 12m" },
    { label: "Sponsor tasks", value: 9, hint: "3 high priority" },
    { label: "Mentor pings", value: 14, hint: "5 in last 30m" },
];

function Dashboard() {
    const session = Route.useLoaderData() as SessionData;
    const metricsResponse = useQuery(api.dashboard.metrics) as
        | ApiResponse<{ metrics: DashboardMetric[] }>
        | undefined;
    const metrics =
        metricsResponse?.data?.metrics &&
        metricsResponse.data.metrics.length > 0
            ? metricsResponse.data.metrics
            : fallbackMetrics;

    async function handleLogout() {
        await logoutFn();
    }

    return (
        <main className="page">
            <section className="dashboard">
                <header className="dashboard-header">
                    <div>
                        <p className="eyebrow">Ops Control</p>
                        <h1>Command dashboard</h1>
                        <p className="muted">
                            Signed in as {session.displayName ?? session.email}
                        </p>
                    </div>
                    <button className="btn btn-ghost" onClick={handleLogout}>
                        Sign out
                    </button>
                </header>
                <div className="metric-grid">
                    {metrics.map((metric) => (
                        <article className="panel" key={metric.label}>
                            <p className="metric-label">{metric.label}</p>
                            <p className="metric-value">{metric.value}</p>
                            {metric.hint ? (
                                <p className="muted">{metric.hint}</p>
                            ) : null}
                        </article>
                    ))}
                </div>
                <div className="panel feed">
                    <div>
                        <h3>Next actions</h3>
                        <p className="muted">
                            Keep the floor moving while reviews catch up.
                        </p>
                    </div>
                    <ul>
                        <li>
                            Dispatch two reviewers to the waitlist queue.{" "}
                            <span className="tag">Review</span>
                        </li>
                        <li>
                            Check-in wave 4 is 12 minutes out.{" "}
                            <span className="tag">Ops</span>
                        </li>
                        <li>
                            Sponsor lounge request: HDMI adapter needed.{" "}
                            <span className="tag">Sponsors</span>
                        </li>
                    </ul>
                </div>
            </section>
        </main>
    );
}
