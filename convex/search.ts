import { query } from "./_generated/server";
import { v } from "convex/values";
import { ok } from "./lib/response";

function stripAccount(account: { password?: string; [key: string]: unknown }) {
    const { password: _password, ...rest } = account;
    return rest;
}

export const accountsByEmail = query({
    args: {
        term: v.string(),
    },
    handler: async (ctx, args) => {
        const term = args.term.toLowerCase();
        const accounts = await ctx.db.query("accounts").collect();
        const matches = accounts
            .filter((account) => account.email.toLowerCase().includes(term))
            .map((account) => stripAccount(account));

        if (matches.length === 0) {
            return ok("Query search successful. No results found.", {});
        }

        return ok("Query search successful. Returning results.", matches);
    },
});
