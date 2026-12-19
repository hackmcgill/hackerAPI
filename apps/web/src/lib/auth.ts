import { createServerFn } from "@tanstack/react-start";
import { redirect } from "@tanstack/react-router";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@hackerapi/shared/convex";
import type { AuthUser, SessionData } from "@hackerapi/shared";
import { useAppSession } from "./session";
import { createTraceId, logServerEvent } from "./server-logger";

type ApiResponse<T> = {
    ok: boolean;
    message: string;
    data?: T;
};

const CONVEX_URL =
    process.env.CONVEX_URL ??
    process.env.VITE_CONVEX_URL ??
    "http://127.0.0.1:3210";

const convexClient = new ConvexHttpClient(CONVEX_URL);

export const loginFn = createServerFn({ method: "POST" })
    .inputValidator((data: { email: string; password: string }) => ({
        email: data.email?.trim() ?? "",
        password: data.password ?? "",
    }))
    .handler(async ({ data }) => {
        const traceId = createTraceId();
        logServerEvent({ event: "auth.login.start", traceId });

        if (!data.email || !data.password) {
            logServerEvent({ event: "auth.login.invalid", traceId });
            return { error: "Email and password are required." };
        }

        const result = (await convexClient.mutation(api.auth.login, {
            email: data.email,
            password: data.password,
        })) as ApiResponse<{
            token: string;
            accountId: string;
            email: string;
            accountType: string;
        }>;

        if (!result.ok || !result.data) {
            logServerEvent({ event: "auth.login.failure", traceId });
            return { error: result.message };
        }

        const session = await useAppSession();
        await session.update({
            userId: String(result.data.accountId),
            email: result.data.email,
            accountType: result.data.accountType as SessionData["accountType"],
            displayName: result.data.email,
            token: result.data.token,
        });

        logServerEvent({ event: "auth.login.success", traceId });

        throw redirect({ to: "/dashboard" });
    });

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
    const traceId = createTraceId();
    logServerEvent({ event: "auth.logout.start", traceId });
    const session = await useAppSession();
    const token = session.data.token;

    if (token) {
        await convexClient.mutation(api.auth.logout, { token });
    }

    await session.clear();
    logServerEvent({ event: "auth.logout.success", traceId });
    throw redirect({ to: "/login" });
});

export const getCurrentUserFn = createServerFn({ method: "GET" }).handler(
    async () => {
        const session = await useAppSession();

        if (!session.data.userId || !session.data.email) {
            return null;
        }

        return {
            id: session.data.userId,
            email: session.data.email,
            accountType: session.data.accountType ?? "Hacker",
            displayName: session.data.displayName,
        } satisfies AuthUser;
    },
);

export const requireAuth = createServerFn().handler(async () => {
    const session = await useAppSession();

    if (!session.data.userId) {
        throw redirect({ to: "/login" });
    }

    return session.data as SessionData;
});
