import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { ok, fail } from "./lib/response";
import { sponsorPatchValidator } from "./lib/validators";

export const create = mutation({
    args: {
        accountId: v.id("accounts"),
        tier: v.number(),
        company: v.string(),
        contractURL: v.string(),
    },
    handler: async (ctx, args) => {
        const account = await ctx.db.get(args.accountId);
        if (!account) {
            return fail("Account not found.");
        }
        if (!account.confirmed) {
            return fail("Account not verified.");
        }

        const isSponsor =
            account.accountType === "Sponsor" ||
            account.accountType.startsWith("SponsorT");
        if (!isSponsor) {
            return fail("Wrong account type");
        }

        const existing = await ctx.db
            .query("sponsors")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();
        if (existing) {
            return fail("Conflict with sponsor accountId link");
        }

        const now = Date.now();
        const sponsorId = await ctx.db.insert("sponsors", {
            accountId: args.accountId,
            tier: args.tier,
            company: args.company,
            contractURL: args.contractURL,
            nominees: [],
            createdAt: now,
            updatedAt: now,
        });

        return ok("Sponsor creation successful.", { sponsorId });
    },
});

export const update = mutation({
    args: {
        id: v.id("sponsors"),
        patch: sponsorPatchValidator,
    },
    handler: async (ctx, args) => {
        const sponsor = await ctx.db.get(args.id);
        if (!sponsor) {
            return fail("Sponsor not found.");
        }

        await ctx.db.patch(args.id, {
            ...args.patch,
            updatedAt: Date.now(),
        });

        return ok("Sponsor update successful.");
    },
});

export const addNominee = mutation({
    args: {
        sponsorId: v.id("sponsors"),
        hackerId: v.id("hackers"),
    },
    handler: async (ctx, args) => {
        const sponsor = await ctx.db.get(args.sponsorId);
        if (!sponsor) {
            return fail("Sponsor not found.");
        }

        const nominees = sponsor.nominees ?? [];
        if (!nominees.includes(args.hackerId)) {
            nominees.push(args.hackerId);
        }

        await ctx.db.patch(args.sponsorId, {
            nominees,
            updatedAt: Date.now(),
        });

        return ok("Sponsor update successful.");
    },
});

export const getById = query({
    args: {
        id: v.id("sponsors"),
    },
    handler: async (ctx, args) => {
        const sponsor = await ctx.db.get(args.id);
        if (!sponsor) {
            return fail("Sponsor not found.");
        }

        return ok("Sponsor retrieval successful.", { sponsor });
    },
});

export const getByAccount = query({
    args: {
        accountId: v.id("accounts"),
    },
    handler: async (ctx, args) => {
        const sponsor = await ctx.db
            .query("sponsors")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();
        if (!sponsor) {
            return fail("Sponsor not found.");
        }

        return ok("Sponsor retrieval successful.", { sponsor });
    },
});
