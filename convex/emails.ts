import { action, query } from "./_generated/server";
import { v } from "convex/values";
import { LocalEmailProvider } from "@hackerapi/providers/local";
import { ok, fail } from "./lib/response";
import { api } from "./_generated/api";

const provider = new LocalEmailProvider();
const VALID_STATUSES = ["Accepted", "Declined", "Applied"];
const DEFAULT_FROM = process.env.NO_REPLY_EMAIL ?? "noreply@example.com";

export const send = action({
    args: {
        to: v.string(),
        from: v.string(),
        subject: v.string(),
        html: v.optional(v.string()),
        text: v.optional(v.string()),
    },
    handler: async (_ctx, args) => {
        const results = await provider.send({
            to: args.to,
            from: args.from,
            subject: args.subject,
            html: args.html,
            text: args.text,
        });

        return ok("Email send queued.", { results });
    },
});

export const recipientsByStatus = query({
    args: {
        status: v.string(),
    },
    handler: async (ctx, args) => {
        const hackers = await ctx.db
            .query("hackers")
            .withIndex("by_status", (q) => q.eq("status", args.status))
            .collect();

        const recipients: Array<{ email: string; firstName: string }> = [];
        for (const hacker of hackers) {
            if (!hacker.accountId) {
                continue;
            }
            const account = await ctx.db.get(hacker.accountId);
            if (!account) {
                continue;
            }
            recipients.push({
                email: account.email,
                firstName: account.firstName,
            });
        }

        return recipients;
    },
});

export const statusCount = query({
    args: {
        status: v.string(),
    },
    handler: async (ctx, args) => {
        if (!VALID_STATUSES.includes(args.status)) {
            return fail("Invalid status");
        }

        const hackers = await ctx.db
            .query("hackers")
            .withIndex("by_status", (q) => q.eq("status", args.status))
            .collect();

        return ok("Successfully retrieved count", { count: hackers.length });
    },
});

export const sendStatusEmails = action({
    args: {
        status: v.string(),
    },
    handler: async (ctx, args) => {
        if (!VALID_STATUSES.includes(args.status)) {
            return fail("Invalid status");
        }

        const recipients = await ctx.runQuery(api.emails.recipientsByStatus, {
            status: args.status,
        });
        const emailStatus =
            args.status === "Applied" ? "Declined" : args.status;
        const results = { success: 0, failed: 0 };

        for (const recipient of recipients) {
            try {
                await provider.send({
                    to: recipient.email,
                    from: DEFAULT_FROM,
                    subject: `Status update: ${emailStatus}`,
                    text: `Hi ${recipient.firstName}, your status is ${emailStatus}.`,
                });
                results.success += 1;
            } catch {
                results.failed += 1;
            }
        }

        return ok("Successfully sent emails", results);
    },
});
