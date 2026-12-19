import type { AuthUser } from "@hackerapi/shared";

export const DEMO_PASSWORD = "letmein";

const DEMO_USERS: Record<string, AuthUser> = {
    "admin@hack.local": {
        id: "staff-1",
        email: "admin@hack.local",
        accountType: "Staff",
        displayName: "Ops Admin",
    },
    "review@hack.local": {
        id: "hackboard-1",
        email: "review@hack.local",
        accountType: "Hackboard",
        displayName: "Review Lead",
    },
    "sponsor@hack.local": {
        id: "sponsor-1",
        email: "sponsor@hack.local",
        accountType: "SponsorT3",
        displayName: "Sponsor Liaison",
    },
};

function normalizeEmail(email: string) {
    return email.trim().toLowerCase();
}

export function resolveDemoUser(email: string): AuthUser {
    const normalized = normalizeEmail(email);
    return (
        DEMO_USERS[normalized] ?? {
            id: `local-${normalized}`,
            email: normalized,
            accountType: "Hacker",
            displayName: "Hacker",
        }
    );
}
