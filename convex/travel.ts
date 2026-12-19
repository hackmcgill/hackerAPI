import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { ok, fail } from "./lib/response";

export const create = mutation({
    args: {
        accountId: v.id("accounts"),
        hackerId: v.id("hackers"),
        request: v.optional(
            v.object({
                amount: v.number(),
                reason: v.string(),
            }),
        ),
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
        const hacker = await ctx.db.get(args.hackerId);
        if (!hacker) {
            return fail("Hacker not found.");
        }

        const existing = await ctx.db
            .query("travel")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();

        if (existing) {
            return fail("Account already exists.");
        }

        const request = args.request ??
            hacker.application.accommodation.travel ?? {
                amount: 0,
                reason: "",
            };

        const now = Date.now();
        const travelId = await ctx.db.insert("travel", {
            accountId: args.accountId,
            hackerId: args.hackerId,
            status: args.status ?? "None",
            request,
            offer: 0,
            createdAt: now,
            updatedAt: now,
        });

        return ok("Travel creation successful.", { travelId });
    },
});

export const updateStatus = mutation({
    args: {
        id: v.id("travel"),
        status: v.string(),
    },
    handler: async (ctx, args) => {
        const travel = await ctx.db.get(args.id);
        if (!travel) {
            return fail("Travel not found.");
        }
        await ctx.db.patch(args.id, {
            status: args.status,
            updatedAt: Date.now(),
        });
        return ok("Travel update successful.");
    },
});

export const updateOffer = mutation({
    args: {
        id: v.id("travel"),
        offer: v.number(),
    },
    handler: async (ctx, args) => {
        const travel = await ctx.db.get(args.id);
        if (!travel) {
            return fail("Travel not found.");
        }

        await ctx.db.patch(args.id, {
            offer: args.offer,
            updatedAt: Date.now(),
        });

        return ok("Travel update successful.");
    },
});

export const getById = query({
    args: {
        id: v.id("travel"),
    },
    handler: async (ctx, args) => {
        const travel = await ctx.db.get(args.id);
        if (!travel) {
            return fail("Travel not found.");
        }

        return ok("Travel retrieval successful.", { travel });
    },
});

export const getByAccount = query({
    args: {
        accountId: v.id("accounts"),
    },
    handler: async (ctx, args) => {
        const travel = await ctx.db
            .query("travel")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();

        if (!travel) {
            return fail("Travel not found.");
        }

        return ok("Travel retrieval successful.", { travel });
    },
});

export const getByEmail = query({
    args: {
        email: v.string(),
    },
    handler: async (ctx, args) => {
        const account = await ctx.db
            .query("accounts")
            .withIndex("by_email", (q) =>
                q.eq("email", args.email.toLowerCase()),
            )
            .first();
        if (!account) {
            return fail("Account not found.");
        }

        const travel = await ctx.db
            .query("travel")
            .withIndex("by_account", (q) => q.eq("accountId", account._id))
            .first();
        if (!travel) {
            return fail("Travel not found.");
        }

        return ok("Travel retrieval successful.", { travel });
    },
});
