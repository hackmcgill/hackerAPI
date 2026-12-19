import { mutation } from "./_generated/server";
import { v } from "convex/values";
import type { Id, Doc } from "./_generated/dataModel";

type BackfillStats = {
    patched: Record<string, number>;
    missing: Record<string, number>;
};

export const backfillRelationships = mutation({
    args: {
        dryRun: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const dryRun = args.dryRun ?? false;
        const stats: BackfillStats = {
            patched: {},
            missing: {},
        };

        const accounts = await ctx.db.query("accounts").collect();
        const hackers = await ctx.db.query("hackers").collect();
        const teams = await ctx.db.query("teams").collect();
        const roles = await ctx.db.query("roles").collect();

        const accountMap = new Map<string, Id<"accounts">>();
        for (const account of accounts) {
            if (account.legacyId) {
                accountMap.set(account.legacyId, account._id);
            }
        }

        const hackerMap = new Map<string, Id<"hackers">>();
        for (const hacker of hackers) {
            if (hacker.legacyId) {
                hackerMap.set(hacker.legacyId, hacker._id);
            }
        }

        const teamMap = new Map<string, Id<"teams">>();
        for (const team of teams) {
            if (team.legacyId) {
                teamMap.set(team.legacyId, team._id);
            }
        }

        const roleMap = new Map<string, Id<"roles">>();
        for (const role of roles) {
            if (role.legacyId) {
                roleMap.set(role.legacyId, role._id);
            }
        }

        const increment = (bucket: Record<string, number>, key: string) => {
            bucket[key] = (bucket[key] ?? 0) + 1;
        };

        const patchDoc = async (
            table: string,
            id: Id<any>,
            patch: Record<string, unknown>,
        ) => {
            if (Object.keys(patch).length === 0) {
                return;
            }
            increment(stats.patched, table);
            if (!dryRun) {
                await ctx.db.patch(id, patch as any);
            }
        };

        for (const hacker of hackers) {
            const patch: Partial<Doc<"hackers">> = {};

            if (!hacker.accountId && hacker.legacyAccountId) {
                const accountId = accountMap.get(hacker.legacyAccountId);
                if (accountId) {
                    patch.accountId = accountId;
                } else {
                    increment(stats.missing, "hackers.accountId");
                }
            }

            if (!hacker.teamId && hacker.legacyTeamId) {
                const teamId = teamMap.get(hacker.legacyTeamId);
                if (teamId) {
                    patch.teamId = teamId;
                } else {
                    increment(stats.missing, "hackers.teamId");
                }
            }

            if (!hacker.application.teamId && hacker.application.legacyTeamId) {
                const teamId = teamMap.get(hacker.application.legacyTeamId);
                if (teamId) {
                    patch.application = {
                        ...hacker.application,
                        teamId,
                    };
                } else {
                    increment(stats.missing, "hackers.application.teamId");
                }
            }

            await patchDoc("hackers", hacker._id, patch);
        }

        for (const team of teams) {
            const legacyMembers = team.legacyMemberIds ?? [];
            if (!legacyMembers.length) {
                continue;
            }
            const memberIds = legacyMembers
                .map((legacyId) => hackerMap.get(legacyId))
                .filter(Boolean) as Id<"hackers">[];

            if (memberIds.length < legacyMembers.length) {
                increment(stats.missing, "teams.members");
            }

            await patchDoc("teams", team._id, {
                members: memberIds,
            });
        }

        const travelDocs = await ctx.db.query("travel").collect();
        for (const travel of travelDocs) {
            const patch: Partial<Doc<"travel">> = {};

            if (!travel.accountId && travel.legacyAccountId) {
                const accountId = accountMap.get(travel.legacyAccountId);
                if (accountId) {
                    patch.accountId = accountId;
                } else {
                    increment(stats.missing, "travel.accountId");
                }
            }

            if (!travel.hackerId && travel.legacyHackerId) {
                const hackerId = hackerMap.get(travel.legacyHackerId);
                if (hackerId) {
                    patch.hackerId = hackerId;
                } else {
                    increment(stats.missing, "travel.hackerId");
                }
            }

            await patchDoc("travel", travel._id, patch);
        }

        const sponsors = await ctx.db.query("sponsors").collect();
        for (const sponsor of sponsors) {
            const patch: Partial<Doc<"sponsors">> = {};

            if (!sponsor.accountId && sponsor.legacyAccountId) {
                const accountId = accountMap.get(sponsor.legacyAccountId);
                if (accountId) {
                    patch.accountId = accountId;
                } else {
                    increment(stats.missing, "sponsors.accountId");
                }
            }

            const legacyNominees = sponsor.legacyNomineeIds ?? [];
            if (legacyNominees.length > 0) {
                const nominees = legacyNominees
                    .map((legacyId) => hackerMap.get(legacyId))
                    .filter(Boolean) as Id<"hackers">[];
                if (nominees.length < legacyNominees.length) {
                    increment(stats.missing, "sponsors.nominees");
                }
                patch.nominees = nominees;
            }

            await patchDoc("sponsors", sponsor._id, patch);
        }

        const staffDocs = await ctx.db.query("staff").collect();
        for (const staff of staffDocs) {
            if (staff.accountId || !staff.legacyAccountId) {
                continue;
            }
            const accountId = accountMap.get(staff.legacyAccountId);
            if (accountId) {
                await patchDoc("staff", staff._id, { accountId });
            } else {
                increment(stats.missing, "staff.accountId");
            }
        }

        const volunteerDocs = await ctx.db.query("volunteers").collect();
        for (const volunteer of volunteerDocs) {
            if (volunteer.accountId || !volunteer.legacyAccountId) {
                continue;
            }
            const accountId = accountMap.get(volunteer.legacyAccountId);
            if (accountId) {
                await patchDoc("volunteers", volunteer._id, { accountId });
            } else {
                increment(stats.missing, "volunteers.accountId");
            }
        }

        const roleBindings = await ctx.db.query("roleBindings").collect();
        for (const roleBinding of roleBindings) {
            const patch: Partial<Doc<"roleBindings">> = {};

            if (!roleBinding.accountId && roleBinding.legacyAccountId) {
                const accountId = accountMap.get(roleBinding.legacyAccountId);
                if (accountId) {
                    patch.accountId = accountId;
                } else {
                    increment(stats.missing, "roleBindings.accountId");
                }
            }

            const legacyRoleIds = roleBinding.legacyRoleIds ?? [];
            if (legacyRoleIds.length > 0) {
                const roles = legacyRoleIds
                    .map((legacyId) => roleMap.get(legacyId))
                    .filter(Boolean) as Id<"roles">[];
                if (roles.length < legacyRoleIds.length) {
                    increment(stats.missing, "roleBindings.roles");
                }
                patch.roles = roles;
            }

            await patchDoc("roleBindings", roleBinding._id, patch);
        }

        const buses = await ctx.db.query("buses").collect();
        for (const bus of buses) {
            const legacyHackers = bus.legacyHackerIds ?? [];
            if (legacyHackers.length === 0) {
                continue;
            }
            const hackersForBus = legacyHackers
                .map((legacyId) => hackerMap.get(legacyId))
                .filter(Boolean) as Id<"hackers">[];
            if (hackersForBus.length < legacyHackers.length) {
                increment(stats.missing, "buses.hackers");
            }
            await patchDoc("buses", bus._id, { hackers: hackersForBus });
        }

        const confirmationTokens = await ctx.db
            .query("accountConfirmationTokens")
            .collect();
        for (const token of confirmationTokens) {
            if (token.accountId || !token.legacyAccountId) {
                continue;
            }
            const accountId = accountMap.get(token.legacyAccountId);
            if (accountId) {
                await patchDoc("accountConfirmationTokens", token._id, {
                    accountId,
                });
            } else {
                increment(stats.missing, "accountConfirmationTokens.accountId");
            }
        }

        const resetTokens = await ctx.db.query("passwordResetTokens").collect();
        for (const token of resetTokens) {
            if (token.accountId || !token.legacyAccountId) {
                continue;
            }
            const accountId = accountMap.get(token.legacyAccountId);
            if (accountId) {
                await patchDoc("passwordResetTokens", token._id, { accountId });
            } else {
                increment(stats.missing, "passwordResetTokens.accountId");
            }
        }

        return {
            dryRun,
            patched: stats.patched,
            missing: stats.missing,
        };
    },
});
