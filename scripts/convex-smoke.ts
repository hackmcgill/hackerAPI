import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";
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

type ApiResult<T> = {
    ok: boolean;
    message: string;
    data?: T;
};

async function main() {
    const convexUrl = process.env.CONVEX_URL ?? readEnvValue("CONVEX_URL");
    if (!convexUrl) {
        throw new Error("CONVEX_URL is not set. Run `bunx convex dev` first.");
    }

    const client = new ConvexHttpClient(convexUrl);
    const email = `smoke-${Date.now()}@hack.local`;

    const createResult = (await client.mutation(api.accounts.create, {
        firstName: "Smoke",
        lastName: "Test",
        email,
        password: "hashed-password",
        age: 21,
        accountType: "Hacker",
    })) as ApiResult<{ accountId: string }>;

    if (!createResult.ok || !createResult.data) {
        throw new Error(`Smoke test failed: ${createResult.message}`);
    }

    const accountResult = (await client.query(api.accounts.getByEmail, {
        email,
    })) as ApiResult<{ account: { _id: string; email: string } }>;
    if (!accountResult.ok || !accountResult.data) {
        throw new Error(`Smoke test failed: ${accountResult.message}`);
    }

    const account = accountResult.data.account;
    if (!account || account._id !== createResult.data.accountId) {
        throw new Error("Smoke test failed to fetch the created account.");
    }

    console.log("Convex smoke test passed", { id: account._id, email });
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
