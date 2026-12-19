import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { roleRouteValidator } from "./lib/validators";
import { ok } from "./lib/response";

export const create = mutation({
    args: {
        name: v.string(),
        routes: v.optional(v.array(roleRouteValidator)),
    },
    handler: async (ctx, args) => {
        const now = Date.now();
        const roleId = await ctx.db.insert("roles", {
            name: args.name,
            routes: args.routes ?? [],
            createdAt: now,
            updatedAt: now,
        });

        return ok("Role creation successful.", { roleId });
    },
});
