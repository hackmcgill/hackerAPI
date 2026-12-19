import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { ok, fail } from "./lib/response";

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24;

export const login = mutation({
    args: {
        email: v.string(),
        password: v.string(),
    },
    handler: async (ctx, args) => {
        const account = await ctx.db
            .query("accounts")
            .withIndex("by_email", (q) =>
                q.eq("email", args.email.toLowerCase()),
            )
            .first();

        if (!account || account.password !== args.password) {
            return fail("Invalid credentials.");
        }

        const now = Date.now();
        const token = crypto.randomUUID();
        await ctx.db.insert("sessions", {
            accountId: account._id,
            token,
            expiresAt: now + SESSION_DURATION_MS,
            createdAt: now,
            updatedAt: now,
        });

        return ok("Login successful.", {
            token,
            accountId: account._id,
            email: account.email,
            accountType: account.accountType,
        });
    },
});

export const logout = mutation({
    args: {
        token: v.string(),
    },
    handler: async (ctx, args) => {
        const session = await ctx.db
            .query("sessions")
            .withIndex("by_token", (q) => q.eq("token", args.token))
            .first();

        if (session) {
            await ctx.db.delete(session._id);
        }

        return ok("Logout successful.");
    },
});

export const changePassword = mutation({
    args: {
        accountId: v.id("accounts"),
        oldPassword: v.string(),
        newPassword: v.string(),
    },
    handler: async (ctx, args) => {
        const account = await ctx.db.get(args.accountId);
        if (!account) {
            return fail("Account not found.");
        }
        if (account.password !== args.oldPassword) {
            return fail("Invalid credentials.");
        }

        await ctx.db.patch(args.accountId, {
            password: args.newPassword,
            updatedAt: Date.now(),
        });

        return ok("Reset password successful.");
    },
});

export const requestPasswordReset = mutation({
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
            return ok("Send reset email successful.");
        }

        const now = Date.now();
        const token = crypto.randomUUID();
        const resetId = await ctx.db.insert("passwordResetTokens", {
            accountId: account._id,
            token,
            wasUsed: false,
            createdAt: now,
            updatedAt: now,
        });

        return ok("Send reset email successful.", { resetId, token });
    },
});

export const resetPassword = mutation({
    args: {
        token: v.string(),
        password: v.string(),
    },
    handler: async (ctx, args) => {
        const reset = await ctx.db
            .query("passwordResetTokens")
            .withIndex("by_token", (q) => q.eq("token", args.token))
            .first();

        if (!reset || reset.wasUsed || !reset.accountId) {
            return fail("Invalid reset token.");
        }

        await ctx.db.patch(reset.accountId, {
            password: args.password,
            updatedAt: Date.now(),
        });
        await ctx.db.patch(reset._id, {
            wasUsed: true,
            updatedAt: Date.now(),
        });

        return ok("Reset password successful.");
    },
});

export const confirmAccount = mutation({
    args: {
        token: v.string(),
    },
    handler: async (ctx, args) => {
        const confirmation = await ctx.db
            .query("accountConfirmationTokens")
            .withIndex("by_token", (q) => q.eq("token", args.token))
            .first();

        if (!confirmation || !confirmation.accountId) {
            return fail("Invalid confirmation token.");
        }

        await ctx.db.patch(confirmation.accountId, {
            confirmed: true,
            updatedAt: Date.now(),
        });
        await ctx.db.delete(confirmation._id);

        return ok("Confirm account successful.");
    },
});

export const resendConfirmation = mutation({
    args: {
        accountId: v.id("accounts"),
    },
    handler: async (ctx, args) => {
        const account = await ctx.db.get(args.accountId);
        if (!account) {
            return fail("Account not found.");
        }
        if (account.confirmed) {
            return fail("Account already confirmed.");
        }

        const confirmation = await ctx.db
            .query("accountConfirmationTokens")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();

        if (!confirmation) {
            return fail("Account confirmation token does not exist.");
        }

        const now = Date.now();
        const token = crypto.randomUUID();
        await ctx.db.patch(confirmation._id, {
            token,
            updatedAt: now,
        });

        return ok("Send confirmation email successful.", {
            confirmationId: confirmation._id,
            token,
        });
    },
});

export const getRoleBindings = query({
    args: {
        accountId: v.id("accounts"),
    },
    handler: async (ctx, args) => {
        const roleBinding = await ctx.db
            .query("roleBindings")
            .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
            .first();

        if (!roleBinding) {
            return fail("Role bindings not found.");
        }

        const roles = await Promise.all(
            (roleBinding.roles ?? []).map(async (roleId) => ctx.db.get(roleId)),
        );

        return ok("Get role bindings successful.", {
            ...roleBinding,
            roles: roles.filter((role) => role !== null),
        });
    },
});

export const getRoles = query({
    args: {},
    handler: async (ctx) => {
        const roles = await ctx.db.query("roles").collect();
        return ok("Get roles successful.", roles);
    },
});
