import { v } from "convex/values";

export const applicationValidator = v.object({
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
    location: v.object({
        timeZone: v.optional(v.string()),
        country: v.optional(v.string()),
        city: v.optional(v.string()),
    }),
});

export const accountPatchValidator = v.object({
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    pronoun: v.optional(v.string()),
    gender: v.optional(v.string()),
    dietaryRestrictions: v.optional(v.array(v.string())),
    phoneNumber: v.optional(v.number()),
});

export const roleRouteValidator = v.object({
    uri: v.string(),
    requestType: v.string(),
});

export const teamPatchValidator = v.object({
    name: v.optional(v.string()),
    projectName: v.optional(v.string()),
    devpostURL: v.optional(v.string()),
});

export const sponsorPatchValidator = v.object({
    company: v.optional(v.string()),
    contractURL: v.optional(v.string()),
    nominees: v.optional(v.array(v.id("hackers"))),
});

export const settingsPatchValidator = v.object({
    openTime: v.number(),
    closeTime: v.number(),
    confirmTime: v.number(),
    isRemote: v.optional(v.boolean()),
});
