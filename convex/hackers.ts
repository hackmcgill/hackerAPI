import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { applicationValidator } from "./lib/validators";
import { ok, fail } from "./lib/response";

export const getByAccount = query({
    args: {
        accountId: v.id("accounts"),
    },
    handler: async (ctx, args) => {
        const hacker = await ctx.db
            .query("hackers")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();

        if (!hacker) {
            return fail("Hacker not found.");
        }

        return ok("Hacker retrieval successful.", { hacker });
    },
});

export const getById = query({
    args: {
        id: v.id("hackers"),
    },
    handler: async (ctx, args) => {
        const hacker = await ctx.db.get(args.id);
        if (!hacker) {
            return fail("Hacker not found.");
        }

        return ok("Hacker found by id.", { hacker });
    },
});

export const create = mutation({
    args: {
        accountId: v.id("accounts"),
        application: applicationValidator,
        status: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const account = await ctx.db.get(args.accountId);
        if (!account) {
            return fail("Account not found.");
        }
        if (!account.confirmed) {
            return fail("Account not verified.");
        }
        if (account.accountType !== "Hacker") {
            return fail("Wrong account type");
        }

        const existing = await ctx.db
            .query("hackers")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();

        if (existing) {
            return fail("Account already exists.");
        }

        const now = Date.now();
        const hackerId = await ctx.db.insert("hackers", {
            accountId: args.accountId,
            status: args.status ?? "Applied",
            reviewerStatus: "None",
            reviewerStatus2: "None",
            reviewerName: "",
            reviewerName2: "",
            reviewerComments: "",
            reviewerComments2: "",
            application: {
                ...args.application,
                teamId: args.application.teamId,
                legacyTeamId: undefined,
            },
            teamId: args.application.teamId,
            legacyTeamId: undefined,
            createdAt: now,
            updatedAt: now,
        });

        return ok("Hacker creation successful.", { hackerId });
    },
});

export const updateStatus = mutation({
    args: {
        id: v.id("hackers"),
        status: v.string(),
    },
    handler: async (ctx, args) => {
        const hacker = await ctx.db.get(args.id);
        if (!hacker) {
            return fail("Hacker not found.");
        }

        await ctx.db.patch(args.id, {
            status: args.status,
            updatedAt: Date.now(),
        });

        return ok("Hacker update successful.");
    },
});
