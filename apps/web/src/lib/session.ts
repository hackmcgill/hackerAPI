import { useSession } from "@tanstack/react-start/server";
import type { SessionData } from "@hackerapi/shared";

const FALLBACK_SESSION_SECRET = "dev-session-secret-change-me-please-32chars";

export function useAppSession() {
    return useSession<SessionData>({
        name: "hackboard-session",
        password: process.env.SESSION_SECRET ?? FALLBACK_SESSION_SECRET,
        cookie: {
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            httpOnly: true,
        },
    });
}
