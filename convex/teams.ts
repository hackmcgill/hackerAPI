import type { Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { ok, fail } from "./lib/response";
import { teamPatchValidator } from "./lib/validators";

const MAX_TEAM_SIZE = 4;

async function removeHackerFromTeam(
    ctx: MutationCtx,
    teamId: Id<"teams">,
    hackerId: Id<"hackers">,
) {
    const team = await ctx.db.get(teamId);
    if (!team) {
        return;
    }

    const members = team.members ?? [];
    const updatedMembers = members.filter((id) => id !== hackerId);
    if (updatedMembers.length === 0) {
        await ctx.db.delete(teamId);
        return;
    }

    await ctx.db.patch(teamId, {
        members: updatedMembers,
        updatedAt: Date.now(),
    });
}

export const create = mutation({
    args: {
        name: v.string(),
        projectName: v.optional(v.string()),
        devpostURL: v.optional(v.string()),
        hackerId: v.id("hackers"),
    },
    handler: async (ctx, args) => {
        const hacker = await ctx.db.get(args.hackerId);
        if (!hacker) {
            return fail("Hacker not found.");
        }
        if (hacker.teamId) {
            return fail("Conflict with team member being in another team");
        }

        const existing = await ctx.db
            .query("teams")
            .withIndex("by_name", (q) => q.eq("name", args.name))
            .first();

        if (existing) {
            return fail("Conflict with team name already in use");
        }

        const now = Date.now();
        const teamId = await ctx.db.insert("teams", {
            name: args.name,
            members: [args.hackerId],
            devpostURL: args.devpostURL,
            projectName: args.projectName,
            createdAt: now,
            updatedAt: now,
        });

        await ctx.db.patch(args.hackerId, {
            teamId,
            updatedAt: now,
        });

        return ok("Team creation successful.", { teamId });
    },
});

export const join = mutation({
    args: {
        teamId: v.optional(v.id("teams")),
        name: v.optional(v.string()),
        hackerId: v.id("hackers"),
    },
    handler: async (ctx, args) => {
        const hacker = await ctx.db.get(args.hackerId);
        if (!hacker) {
            return fail("Hacker not found.");
        }

        const name = args.name;
        const team = args.teamId
            ? await ctx.db.get(args.teamId)
            : name
              ? await ctx.db
                    .query("teams")
                    .withIndex("by_name", (q) => q.eq("name", name))
                    .first()
              : null;

        if (!team) {
            return fail("Team not found.");
        }

        const members = team.members ?? [];
        if (members.includes(args.hackerId)) {
            return fail("Hacker is already on receiving team");
        }
        if (members.length >= MAX_TEAM_SIZE) {
            return fail("Team full");
        }

        const now = Date.now();
        if (hacker.teamId && hacker.teamId !== team._id) {
            await removeHackerFromTeam(ctx, hacker.teamId, args.hackerId);
        }

        const updatedMembers = [...members, args.hackerId];
        await ctx.db.patch(team._id, {
            members: updatedMembers,
            updatedAt: now,
        });
        await ctx.db.patch(args.hackerId, {
            teamId: team._id,
            updatedAt: now,
        });

        return ok("Team join successful.");
    },
});

export const leave = mutation({
    args: {
        hackerId: v.id("hackers"),
        teamId: v.optional(v.id("teams")),
    },
    handler: async (ctx, args) => {
        const hacker = await ctx.db.get(args.hackerId);
        if (!hacker) {
            return fail("Hacker not found.");
        }

        const currentTeamId = args.teamId ?? hacker.teamId;
        if (currentTeamId) {
            await removeHackerFromTeam(ctx, currentTeamId, args.hackerId);
        }

        await ctx.db.patch(args.hackerId, {
            teamId: undefined,
            updatedAt: Date.now(),
        });

        return ok("Removal from team successful.");
    },
});

export const update = mutation({
    args: {
        hackerId: v.id("hackers"),
        patch: teamPatchValidator,
    },
    handler: async (ctx, args) => {
        const hacker = await ctx.db.get(args.hackerId);
        if (!hacker) {
            return fail("Hacker not found.");
        }

        if (!hacker.teamId) {
            return fail("Team not found.");
        }

        await ctx.db.patch(hacker.teamId, {
            ...args.patch,
            updatedAt: Date.now(),
        });

        return ok("Team update successful.", { teamId: hacker.teamId });
    },
});

export const getById = query({
    args: {
        id: v.id("teams"),
    },
    handler: async (ctx, args) => {
        const team = await ctx.db.get(args.id);
        if (!team) {
            return fail("Team not found.");
        }

        const hackerDocs = team.members?.length
            ? await Promise.all(team.members.map((id) => ctx.db.get(id)))
            : await ctx.db
                  .query("hackers")
                  .withIndex("by_team", (q) => q.eq("teamId", args.id))
                  .collect();

        const members = [] as Array<{
            id: string;
            school: string;
            status: string;
            firstName: string;
            lastName: string;
        }>;

        for (const hacker of hackerDocs) {
            if (!hacker) {
                continue;
            }
            const account = hacker.accountId
                ? await ctx.db.get(hacker.accountId)
                : null;
            members.push({
                id: String(hacker._id),
                school: hacker.application.general.school,
                status: hacker.status,
                firstName: account?.firstName ?? "",
                lastName: account?.lastName ?? "",
            });
        }

        return ok("Team retrieval successful.", { team, members });
    },
});
