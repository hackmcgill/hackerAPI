import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { loginFn } from "../lib/auth";

export const Route = createFileRoute("/login")({
    component: Login,
});

function Login() {
    const [email, setEmail] = useState("admin@hack.local");
    const [password, setPassword] = useState("letmein");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setPending(true);

        try {
            const result = await loginFn({ data: { email, password } });
            if (result?.error) {
                setError(result.error);
            }
        } catch {
            setError("Something went wrong. Try again.");
        } finally {
            setPending(false);
        }
    }

    return (
        <main className="page">
            <section className="auth">
                <div className="auth-card">
                    <div className="auth-header">
                        <p className="eyebrow">Hackboard Access</p>
                        <h1>Sign in to the ops deck</h1>
                        <p className="muted">
                            Use one of the demo accounts below, or enter any
                            email with the password{" "}
                            <span className="mono">letmein</span>.
                        </p>
                    </div>
                    <form className="auth-form" onSubmit={handleSubmit}>
                        <label className="field">
                            <span>Email</span>
                            <input
                                type="email"
                                name="email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                placeholder="you@hack.local"
                                required
                            />
                        </label>
                        <label className="field">
                            <span>Password</span>
                            <input
                                type="password"
                                name="password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                required
                            />
                        </label>
                        {error ? <p className="error">{error}</p> : null}
                        <button
                            className="btn btn-primary"
                            type="submit"
                            disabled={pending}
                        >
                            {pending ? "Signing in..." : "Sign in"}
                        </button>
                    </form>
                    <div className="auth-footer">
                        <p className="muted">
                            Need the status wall?{" "}
                            <Link to="/dashboard">Jump to the dashboard</Link>.
                        </p>
                    </div>
                </div>
                <div className="auth-aside">
                    <h3>Demo logins</h3>
                    <ul>
                        <li>
                            <strong>admin@hack.local</strong>
                            <span>Staff control room</span>
                        </li>
                        <li>
                            <strong>review@hack.local</strong>
                            <span>Hackboard reviewer</span>
                        </li>
                        <li>
                            <strong>sponsor@hack.local</strong>
                            <span>Sponsor concierge</span>
                        </li>
                    </ul>
                </div>
            </section>
        </main>
    );
}
