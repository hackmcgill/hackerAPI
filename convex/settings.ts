import { mutation, query } from "./_generated/server";
import { ok, fail } from "./lib/response";
import { settingsPatchValidator } from "./lib/validators";

export const get = query({
    args: {},
    handler: async (ctx) => {
        const settings = await ctx.db.query("settings").first();
        if (!settings) {
            return fail("Settings not found.");
        }

        return ok("Settings get successful.", { settings });
    },
});

export const update = mutation({
    args: {
        patch: settingsPatchValidator,
    },
    handler: async (ctx, args) => {
        const openTime = args.patch.openTime;
        const closeTime = args.patch.closeTime;
        const confirmTime = args.patch.confirmTime;
        if (!(openTime < closeTime && closeTime < confirmTime)) {
            return fail(
                "openTime must be before closeTime, and closeTime must be before confirmTime",
            );
        }

        const existing = await ctx.db.query("settings").first();
        const now = Date.now();

        if (existing) {
            await ctx.db.patch(existing._id, {
                openTime: args.patch.openTime,
                closeTime: args.patch.closeTime,
                confirmTime: args.patch.confirmTime,
                isRemote: args.patch.isRemote ?? existing.isRemote,
                updatedAt: now,
            });
            return ok("Settings update successful.", {
                settingsId: existing._id,
            });
        }

        const settingsId = await ctx.db.insert("settings", {
            openTime: args.patch.openTime,
            closeTime: args.patch.closeTime,
            confirmTime: args.patch.confirmTime,
            isRemote: args.patch.isRemote ?? false,
            createdAt: now,
            updatedAt: now,
        });
        return ok("Settings update successful.", { settingsId });
    },
});
