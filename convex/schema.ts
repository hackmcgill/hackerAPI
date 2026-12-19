import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    accounts: defineTable({
        legacyId: v.optional(v.string()),
        firstName: v.string(),
        lastName: v.string(),
        pronoun: v.optional(v.string()),
        gender: v.optional(v.string()),
        email: v.string(),
        password: v.string(),
        dietaryRestrictions: v.optional(v.array(v.string())),
        confirmed: v.boolean(),
        accountType: v.string(),
        age: v.number(),
        phoneNumber: v.optional(v.number()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_email", ["email"])
        .index("by_legacy_id", ["legacyId"]),
    hackers: defineTable({
        legacyId: v.optional(v.string()),
        accountId: v.optional(v.id("accounts")),
        legacyAccountId: v.optional(v.string()),
        status: v.string(),
        reviewerStatus: v.optional(v.string()),
        reviewerStatus2: v.optional(v.string()),
        reviewerName: v.optional(v.string()),
        reviewerName2: v.optional(v.string()),
        reviewerComments: v.optional(v.string()),
        reviewerComments2: v.optional(v.string()),
        application: v.object({
            general: v.object({
                school: v.string(),
                degree: v.string(),
                fieldOfStudy: v.array(v.string()),
                graduationYear: v.number(),
                jobInterest: v.string(),
                URL: v.object({
                    resume: v.optional(v.string()),
                    github: v.optional(v.string()),
                    dribbble: v.optional(v.string()),
                    personal: v.optional(v.string()),
                    linkedIn: v.optional(v.string()),
                    other: v.optional(v.string()),
                }),
            }),
            shortAnswer: v.object({
                skills: v.optional(v.array(v.string())),
                comments: v.optional(v.string()),
                question1: v.string(),
                question2: v.string(),
                previousHackathons: v.number(),
            }),
            other: v.object({
                ethnicity: v.array(v.string()),
                sendEmail: v.optional(v.boolean()),
                country: v.string(),
                privacyPolicy: v.boolean(),
                codeOfConduct: v.boolean(),
            }),
            accommodation: v.object({
                impairments: v.optional(v.string()),
                barriers: v.optional(v.string()),
                shirtSize: v.string(),
                travel: v.object({
                    amount: v.number(),
                    reason: v.string(),
                }),
                attendancePreference: v.string(),
            }),
            teamId: v.optional(v.id("teams")),
            legacyTeamId: v.optional(v.string()),
            location: v.object({
                timeZone: v.optional(v.string()),
                country: v.optional(v.string()),
                city: v.optional(v.string()),
            }),
        }),
        teamId: v.optional(v.id("teams")),
        legacyTeamId: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_account", ["accountId"])
        .index("by_legacy_id", ["legacyId"])
        .index("by_status", ["status"])
        .index("by_team", ["teamId"]),
    teams: defineTable({
        legacyId: v.optional(v.string()),
        name: v.string(),
        members: v.optional(v.array(v.id("hackers"))),
        legacyMemberIds: v.optional(v.array(v.string())),
        devpostURL: v.optional(v.string()),
        projectName: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_name", ["name"])
        .index("by_legacy_id", ["legacyId"]),
    travel: defineTable({
        legacyId: v.optional(v.string()),
        accountId: v.optional(v.id("accounts")),
        legacyAccountId: v.optional(v.string()),
        hackerId: v.optional(v.id("hackers")),
        legacyHackerId: v.optional(v.string()),
        status: v.string(),
        request: v.object({
            amount: v.number(),
            reason: v.string(),
        }),
        offer: v.number(),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_account", ["accountId"])
        .index("by_hacker", ["hackerId"])
        .index("by_legacy_id", ["legacyId"])
        .index("by_status", ["status"]),
    sponsors: defineTable({
        legacyId: v.optional(v.string()),
        accountId: v.optional(v.id("accounts")),
        legacyAccountId: v.optional(v.string()),
        tier: v.number(),
        company: v.string(),
        contractURL: v.string(),
        nominees: v.optional(v.array(v.id("hackers"))),
        legacyNomineeIds: v.optional(v.array(v.string())),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_account", ["accountId"])
        .index("by_legacy_id", ["legacyId"]),
    staff: defineTable({
        legacyId: v.optional(v.string()),
        accountId: v.optional(v.id("accounts")),
        legacyAccountId: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_account", ["accountId"])
        .index("by_legacy_id", ["legacyId"]),
    volunteers: defineTable({
        legacyId: v.optional(v.string()),
        accountId: v.optional(v.id("accounts")),
        legacyAccountId: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_account", ["accountId"])
        .index("by_legacy_id", ["legacyId"]),
    roles: defineTable({
        legacyId: v.optional(v.string()),
        name: v.string(),
        routes: v.optional(
            v.array(
                v.object({
                    uri: v.string(),
                    requestType: v.string(),
                }),
            ),
        ),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_name", ["name"])
        .index("by_legacy_id", ["legacyId"]),
    roleBindings: defineTable({
        legacyId: v.optional(v.string()),
        accountId: v.optional(v.id("accounts")),
        legacyAccountId: v.optional(v.string()),
        roles: v.optional(v.array(v.id("roles"))),
        legacyRoleIds: v.optional(v.array(v.string())),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_account", ["accountId"])
        .index("by_legacy_id", ["legacyId"]),
    settings: defineTable({
        legacyId: v.optional(v.string()),
        openTime: v.number(),
        closeTime: v.number(),
        confirmTime: v.number(),
        isRemote: v.boolean(),
        createdAt: v.number(),
        updatedAt: v.number(),
    }).index("by_legacy_id", ["legacyId"]),
    emailTemplates: defineTable({
        legacyId: v.optional(v.string()),
        name: v.string(),
        content: v.string(),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_name", ["name"])
        .index("by_legacy_id", ["legacyId"]),
    buses: defineTable({
        legacyId: v.optional(v.string()),
        origin: v.object({
            country: v.string(),
            provinceOrState: v.string(),
            zip: v.string(),
            city: v.string(),
            addr1: v.string(),
            addr2: v.optional(v.string()),
        }),
        capacity: v.number(),
        hackers: v.optional(v.array(v.id("hackers"))),
        legacyHackerIds: v.optional(v.array(v.string())),
        createdAt: v.number(),
        updatedAt: v.number(),
    }).index("by_legacy_id", ["legacyId"]),
    accountConfirmationTokens: defineTable({
        legacyId: v.optional(v.string()),
        accountId: v.optional(v.id("accounts")),
        legacyAccountId: v.optional(v.string()),
        accountType: v.string(),
        email: v.string(),
        confirmationType: v.string(),
        token: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_email", ["email"])
        .index("by_account", ["accountId"])
        .index("by_token", ["token"])
        .index("by_legacy_id", ["legacyId"]),
    passwordResetTokens: defineTable({
        legacyId: v.optional(v.string()),
        accountId: v.optional(v.id("accounts")),
        legacyAccountId: v.optional(v.string()),
        token: v.optional(v.string()),
        wasUsed: v.optional(v.boolean()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_account", ["accountId"])
        .index("by_legacy_id", ["legacyId"])
        .index("by_token", ["token"]),
    sessions: defineTable({
        accountId: v.id("accounts"),
        token: v.string(),
        expiresAt: v.number(),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_account", ["accountId"])
        .index("by_token", ["token"]),
});
