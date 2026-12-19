import { describe, expect, it } from "bun:test";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";
import fs from "fs";
import path from "path";

function readEnvValue(name: string): string | undefined {
    const envPath = path.resolve(process.cwd(), ".env.local");
    if (!fs.existsSync(envPath)) {
        return undefined;
    }

    const contents = fs.readFileSync(envPath, "utf8");
    for (const line of contents.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) {
            continue;
        }
        const [key, ...rest] = trimmed.split("=");
        if (key === name) {
            return rest.join("=").replace(/^"|"$/g, "");
        }
    }

    return undefined;
}

const convexUrl = process.env.CONVEX_URL ?? readEnvValue("CONVEX_URL");
if (!convexUrl) {
    throw new Error("CONVEX_URL is not set. Run `bunx convex dev` first.");
}

const client = new ConvexHttpClient(convexUrl);

type ApiResult<T> = {
    ok: boolean;
    message: string;
    data?: T;
};

function uniqueEmail(prefix: string) {
    const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    return `${prefix}-${suffix}@hack.local`;
}

describe("Convex smoke", () => {
    it("creates and reads an account", async () => {
        const email = uniqueEmail("smoke");

        const createResult = (await client.mutation(api.accounts.create, {
            firstName: "Smoke",
            lastName: "Test",
            email,
            password: "letmein",
            age: 21,
            accountType: "Hacker",
        })) as ApiResult<{ accountId: string }>;

        expect(createResult.ok).toBe(true);
        expect(createResult.data?.accountId).toBeDefined();

        const accountResult = (await client.query(api.accounts.getByEmail, {
            email,
        })) as ApiResult<{ account: { _id: string; email: string } }>;

        expect(accountResult.ok).toBe(true);
        expect(accountResult.data?.account.email).toBe(email);
        expect(accountResult.data?.account._id).toBe(
            createResult.data!.accountId,
        );
    });
});
