import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { accountPatchValidator, roleRouteValidator } from "./lib/validators";
import { ok, fail } from "./lib/response";

function stripAccount(account: { password?: string; [key: string]: unknown }) {
    const { password: _password, ...rest } = account;
    return rest;
}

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

        return ok("Account found by user email.", {
            account: stripAccount(account),
        });
    },
});

export const getById = query({
    args: {
        id: v.id("accounts"),
    },
    handler: async (ctx, args) => {
        const account = await ctx.db.get(args.id);
        if (!account) {
            return fail("Account not found.");
        }

        return ok("Account found by user id.", {
            account: stripAccount(account),
        });
    },
});

export const getSelf = query({
    args: {
        accountId: v.id("accounts"),
    },
    handler: async (ctx, args) => {
        const account = await ctx.db.get(args.accountId);
        if (!account) {
            return fail("Account not found.");
        }

        return ok("Account retrieval successful.", {
            account: stripAccount(account),
        });
    },
});

export const create = mutation({
    args: {
        firstName: v.string(),
        lastName: v.string(),
        email: v.string(),
        password: v.string(),
        age: v.number(),
        accountType: v.string(),
        token: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const email = args.email.toLowerCase();
        const existing = await ctx.db
            .query("accounts")
            .withIndex("by_email", (q) => q.eq("email", email))
            .first();

        if (existing) {
            return fail("Account already exists.");
        }

        let accountType = args.accountType;
        let confirmed = false;
        if (args.token) {
            const confirmation = await ctx.db
                .query("accountConfirmationTokens")
                .withIndex("by_token", (q) => q.eq("token", args.token))
                .first();
            if (!confirmation) {
                return fail("Invalid token for account");
            }
            if (!confirmation.accountId) {
                confirmed = true;
                accountType = confirmation.accountType;
            }
        }

        const now = Date.now();
        const accountId = await ctx.db.insert("accounts", {
            firstName: args.firstName,
            lastName: args.lastName,
            email,
            password: args.password,
            age: args.age,
            accountType,
            confirmed,
            dietaryRestrictions: [],
            createdAt: now,
            updatedAt: now,
        });

        if (!confirmed && accountType === "Hacker") {
            await ctx.db.insert("accountConfirmationTokens", {
                accountId,
                accountType,
                email,
                confirmationType: "Organic",
                token: crypto.randomUUID(),
                createdAt: now,
                updatedAt: now,
            });
        }

        return ok("Account creation successful.", { accountId });
    },
});

export const update = mutation({
    args: {
        id: v.id("accounts"),
        patch: accountPatchValidator,
    },
    handler: async (ctx, args) => {
        const account = await ctx.db.get(args.id);
        if (!account) {
            return fail("Account not found.");
        }

        await ctx.db.patch(args.id, {
            ...args.patch,
            updatedAt: Date.now(),
        });

        return ok("Account update successful.");
    },
});

export const invite = mutation({
    args: {
        email: v.string(),
        accountType: v.string(),
    },
    handler: async (ctx, args) => {
        const now = Date.now();
        const token = crypto.randomUUID();
        const confirmationId = await ctx.db.insert(
            "accountConfirmationTokens",
            {
                accountType: args.accountType,
                email: args.email.toLowerCase(),
                confirmationType: "Invite",
                token,
                createdAt: now,
                updatedAt: now,
            },
        );

        return ok("Account invitation successful.", {
            confirmationId,
            token,
        });
    },
});

export const listInvites = query({
    args: {},
    handler: async (ctx) => {
        const invites = await ctx.db
            .query("accountConfirmationTokens")
            .filter((q) => q.eq(q.field("confirmationType"), "Invite"))
            .collect();
        return ok("Invite retrieval successful.", { invites });
    },
});

export const upsertRole = mutation({
    args: {
        name: v.string(),
        routes: v.optional(v.array(roleRouteValidator)),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("roles")
            .withIndex("by_name", (q) => q.eq("name", args.name))
            .first();
        const now = Date.now();

        if (existing) {
            await ctx.db.patch(existing._id, {
                routes: args.routes ?? existing.routes,
                updatedAt: now,
            });
            return ok("Role update successful.", { roleId: existing._id });
        }

        const roleId = await ctx.db.insert("roles", {
            name: args.name,
            routes: args.routes ?? [],
            createdAt: now,
            updatedAt: now,
        });

        return ok("Role creation successful.", { roleId });
    },
});

export const assignRoles = mutation({
    args: {
        accountId: v.id("accounts"),
        roleIds: v.array(v.id("roles")),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("roleBindings")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();
        const now = Date.now();

        if (existing) {
            await ctx.db.patch(existing._id, {
                roles: args.roleIds,
                updatedAt: now,
            });
            return ok("Role binding updated.", { roleBindingId: existing._id });
        }

        const roleBindingId = await ctx.db.insert("roleBindings", {
            accountId: args.accountId,
            roles: args.roleIds,
            createdAt: now,
            updatedAt: now,
        });

        return ok("Role binding created.", { roleBindingId });
    },
});
