import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { ok, fail } from "./lib/response";

export const create = mutation({
    args: {
        accountId: v.id("accounts"),
    },
    handler: async (ctx, args) => {
        const account = await ctx.db.get(args.accountId);
        if (!account) {
            return fail("Account not found.");
        }
        if (!account.confirmed) {
            return fail("Account not verified.");
        }
        if (account.accountType !== "Volunteer") {
            return fail("Wrong account type");
        }

        const existing = await ctx.db
            .query("volunteers")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();
        if (existing) {
            return fail("Conflict with volunteer accountId link");
        }

        const now = Date.now();
        const volunteerId = await ctx.db.insert("volunteers", {
            accountId: args.accountId,
            createdAt: now,
            updatedAt: now,
        });

        return ok("Volunteer creation successful.", { volunteerId });
    },
});

export const getById = query({
    args: {
        id: v.id("volunteers"),
    },
    handler: async (ctx, args) => {
        const volunteer = await ctx.db.get(args.id);
        if (!volunteer) {
            return fail("Volunteer not found.");
        }
        return ok("Volunteer found by id", { volunteer });
    },
});
