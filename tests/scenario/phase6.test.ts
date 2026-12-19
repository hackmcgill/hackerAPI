import { describe, expect, it } from "bun:test";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";
import fs from "fs";
import path from "path";

function readEnvValue(name: string): string | undefined {
    const envPath = path.resolve(process.cwd(), ".env.local");
    if (!fs.existsSync(envPath)) {
        return undefined;
    }

    const contents = fs.readFileSync(envPath, "utf8");
    for (const line of contents.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) {
            continue;
        }
        const [key, ...rest] = trimmed.split("=");
        if (key === name) {
            return rest.join("=").replace(/^"|"$/g, "");
        }
    }

    return undefined;
}

const convexUrl = process.env.CONVEX_URL ?? readEnvValue("CONVEX_URL");
if (!convexUrl) {
    throw new Error("CONVEX_URL is not set. Run `bunx convex dev` first.");
}

const client = new ConvexHttpClient(convexUrl);

type ApiResult<T> = {
    ok: boolean;
    message: string;
    data?: T;
};

async function runMutation<T>(ref: unknown, args: unknown) {
    return (await client.mutation(ref as never, args as never)) as ApiResult<T>;
}

async function runQuery<T>(ref: unknown, args: unknown) {
    return (await client.query(ref as never, args as never)) as ApiResult<T>;
}

async function runAction<T>(ref: unknown, args: unknown) {
    return (await client.action(ref as never, args as never)) as ApiResult<T>;
}

function uniqueEmail(prefix: string) {
    const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    return `${prefix}-${suffix}@hack.local`;
}

function buildApplication() {
    return {
        general: {
            school: "McGill University",
            degree: "Undergraduate",
            fieldOfStudy: ["Computer Science"],
            graduationYear: 2027,
            jobInterest: "Internship",
            URL: {
                resume: "resume://sample",
                github: "https://github.com/example",
                dribbble: "https://dribbble.com/example",
                personal: "https://example.com",
                linkedIn: "https://linkedin.com/in/example",
                other: "https://example.com/other",
            },
        },
        shortAnswer: {
            skills: ["TypeScript"],
            comments: "Excited to join",
            question1: "Why this hackathon?",
            question2: "What will you build?",
            previousHackathons: 3,
        },
        other: {
            ethnicity: ["Prefer not to say"],
            sendEmail: true,
            country: "Canada",
            privacyPolicy: true,
            codeOfConduct: true,
        },
        accommodation: {
            impairments: "",
            barriers: "",
            shirtSize: "M",
            travel: {
                amount: 120,
                reason: "Flight",
            },
            attendancePreference: "In-person",
        },
        location: {
            timeZone: "America/Toronto",
            country: "Canada",
            city: "Montreal",
        },
    };
}

describe("Phase 6 scenario", () => {
    it("covers auth/account/hacker/team/travel/sponsor/volunteer/settings/search/email/role flows", async () => {
        const hackerEmail = uniqueEmail("hacker");
        const password1 = "letmein1";
        const password2 = "letmein2";
        const password3 = "letmein3";

        const accountCreate = await runMutation<{ accountId: string }>(
            api.accounts.create,
            {
                firstName: "Hacker",
                lastName: "One",
                email: hackerEmail,
                password: password1,
                age: 21,
                accountType: "Hacker",
            },
        );

        expect(accountCreate.ok).toBe(true);
        expect(accountCreate.data?.accountId).toBeDefined();
        const accountId = accountCreate.data!.accountId;

        const accountByEmail = await runQuery<{
            account: { email: string; password?: string; _id: string };
        }>(api.accounts.getByEmail, { email: hackerEmail });
        expect(accountByEmail.ok).toBe(true);
        expect(accountByEmail.data?.account.email).toBe(hackerEmail);
        expect(accountByEmail.data?.account.password).toBeUndefined();

        const confirmation = await runMutation<{
            confirmationId: string;
            token: string;
        }>(api.auth.resendConfirmation, { accountId });
        expect(confirmation.ok).toBe(true);
        const confirmResult = await runMutation<{}>(api.auth.confirmAccount, {
            token: confirmation.data!.token,
        });
        expect(confirmResult.ok).toBe(true);

        const login1 = await runMutation<{ token: string }>(api.auth.login, {
            email: hackerEmail,
            password: password1,
        });
        expect(login1.ok).toBe(true);
        const sessionToken = login1.data!.token;
        await runMutation<{}>(api.auth.logout, { token: sessionToken });

        const changePassword = await runMutation<{}>(api.auth.changePassword, {
            accountId,
            oldPassword: password1,
            newPassword: password2,
        });
        expect(changePassword.ok).toBe(true);

        const login2 = await runMutation<{ token: string }>(api.auth.login, {
            email: hackerEmail,
            password: password2,
        });
        expect(login2.ok).toBe(true);

        const resetRequest = await runMutation<{
            resetId: string;
            token: string;
        }>(api.auth.requestPasswordReset, {
            email: hackerEmail,
        });
        expect(resetRequest.ok).toBe(true);
        expect(resetRequest.data?.token).toBeDefined();

        const resetPassword = await runMutation<{}>(api.auth.resetPassword, {
            token: resetRequest.data!.token,
            password: password3,
        });
        expect(resetPassword.ok).toBe(true);

        const login3 = await runMutation<{ token: string }>(api.auth.login, {
            email: hackerEmail,
            password: password3,
        });
        expect(login3.ok).toBe(true);

        const hackerCreate = await runMutation<{ hackerId: string }>(
            api.hackers.create,
            {
                accountId,
                application: buildApplication(),
            },
        );
        expect(hackerCreate.ok).toBe(true);
        const hackerId = hackerCreate.data!.hackerId;

        const hackerSelf = await runQuery<{ hacker: { _id: string } }>(
            api.hackers.getByAccount,
            {
                accountId,
            },
        );
        expect(hackerSelf.ok).toBe(true);
        expect(hackerSelf.data?.hacker._id).toBe(hackerId);

        const teamName = `team-${Date.now()}`;
        const teamCreate = await runMutation<{ teamId: string }>(
            api.teams.create,
            {
                name: teamName,
                projectName: "Pulse",
                devpostURL: "https://devpost.com/pulse",
                hackerId,
            },
        );
        expect(teamCreate.ok).toBe(true);
        const teamId = teamCreate.data!.teamId;

        const secondEmail = uniqueEmail("hacker");
        const secondAccount = await runMutation<{ accountId: string }>(
            api.accounts.create,
            {
                firstName: "Hacker",
                lastName: "Two",
                email: secondEmail,
                password: "letmein",
                age: 22,
                accountType: "Hacker",
            },
        );
        const secondAccountId = secondAccount.data!.accountId;
        const secondConfirmation = await runMutation<{ token: string }>(
            api.auth.resendConfirmation,
            {
                accountId: secondAccountId,
            },
        );
        await runMutation<{}>(api.auth.confirmAccount, {
            token: secondConfirmation.data!.token,
        });
        const secondHacker = await runMutation<{ hackerId: string }>(
            api.hackers.create,
            {
                accountId: secondAccountId,
                application: buildApplication(),
            },
        );
        const secondHackerId = secondHacker.data!.hackerId;

        const joinTeam = await runMutation<{}>(api.teams.join, {
            name: teamName,
            hackerId: secondHackerId,
        });
        expect(joinTeam.ok).toBe(true);

        const teamDetails = await runQuery<{ members: Array<{ id: string }> }>(
            api.teams.getById,
            { id: teamId },
        );
        expect(teamDetails.ok).toBe(true);
        expect(teamDetails.data?.members.length).toBeGreaterThanOrEqual(2);

        const teamUpdate = await runMutation<{ teamId: string }>(
            api.teams.update,
            {
                hackerId,
                patch: {
                    projectName: "Pulse v2",
                },
            },
        );
        expect(teamUpdate.ok).toBe(true);

        const leaveTeam = await runMutation<{}>(api.teams.leave, {
            hackerId: secondHackerId,
        });
        expect(leaveTeam.ok).toBe(true);

        const travelCreate = await runMutation<{ travelId: string }>(
            api.travel.create,
            {
                accountId,
                hackerId,
                request: { amount: 95, reason: "Train" },
            },
        );
        expect(travelCreate.ok).toBe(true);
        const travelId = travelCreate.data!.travelId;

        const travelByAccount = await runQuery<{ travel: { _id: string } }>(
            api.travel.getByAccount,
            {
                accountId,
            },
        );
        expect(travelByAccount.ok).toBe(true);
        expect(travelByAccount.data?.travel._id).toBe(travelId);

        const travelByEmail = await runQuery<{ travel: { _id: string } }>(
            api.travel.getByEmail,
            { email: hackerEmail },
        );
        expect(travelByEmail.ok).toBe(true);

        const travelStatus = await runMutation<{}>(api.travel.updateStatus, {
            id: travelId,
            status: "Offered",
        });
        expect(travelStatus.ok).toBe(true);

        const travelOffer = await runMutation<{}>(api.travel.updateOffer, {
            id: travelId,
            offer: 75,
        });
        expect(travelOffer.ok).toBe(true);

        const sponsorEmail = uniqueEmail("sponsor");
        const sponsorInvite = await runMutation<{ token: string }>(
            api.accounts.invite,
            {
                email: sponsorEmail,
                accountType: "SponsorT1",
            },
        );
        const sponsorAccount = await runMutation<{ accountId: string }>(
            api.accounts.create,
            {
                firstName: "Sponsor",
                lastName: "One",
                email: sponsorEmail,
                password: "letmein",
                age: 30,
                accountType: "SponsorT1",
                token: sponsorInvite.data!.token,
            },
        );
        const sponsorAccountId = sponsorAccount.data!.accountId;

        const sponsorCreate = await runMutation<{ sponsorId: string }>(
            api.sponsors.create,
            {
                accountId: sponsorAccountId,
                tier: 1,
                company: "Acme",
                contractURL: "https://example.com/contract",
            },
        );
        expect(sponsorCreate.ok).toBe(true);
        const sponsorId = sponsorCreate.data!.sponsorId;

        const sponsorUpdate = await runMutation<{}>(api.sponsors.update, {
            id: sponsorId,
            patch: {
                company: "Acme Global",
            },
        });
        expect(sponsorUpdate.ok).toBe(true);

        const sponsorSelf = await runQuery<{ sponsor: { _id: string } }>(
            api.sponsors.getByAccount,
            {
                accountId: sponsorAccountId,
            },
        );
        expect(sponsorSelf.ok).toBe(true);

        const volunteerEmail = uniqueEmail("volunteer");
        const volunteerInvite = await runMutation<{ token: string }>(
            api.accounts.invite,
            {
                email: volunteerEmail,
                accountType: "Volunteer",
            },
        );
        const volunteerAccount = await runMutation<{ accountId: string }>(
            api.accounts.create,
            {
                firstName: "Volunteer",
                lastName: "One",
                email: volunteerEmail,
                password: "letmein",
                age: 25,
                accountType: "Volunteer",
                token: volunteerInvite.data!.token,
            },
        );
        const volunteerAccountId = volunteerAccount.data!.accountId;

        const volunteerCreate = await runMutation<{ volunteerId: string }>(
            api.volunteers.create,
            {
                accountId: volunteerAccountId,
            },
        );
        expect(volunteerCreate.ok).toBe(true);
        const volunteerId = volunteerCreate.data!.volunteerId;

        const volunteerGet = await runQuery<{ volunteer: { _id: string } }>(
            api.volunteers.getById,
            { id: volunteerId },
        );
        expect(volunteerGet.ok).toBe(true);

        const now = Date.now();
        const settingsUpdate = await runMutation<{ settingsId: string }>(
            api.settings.update,
            {
                patch: {
                    openTime: now - 1000,
                    closeTime: now + 10000,
                    confirmTime: now + 20000,
                    isRemote: true,
                },
            },
        );
        expect(settingsUpdate.ok).toBe(true);

        const settingsGet = await runQuery<{ settings: { _id: string } }>(
            api.settings.get,
            {},
        );
        expect(settingsGet.ok).toBe(true);

        const searchResults = await runQuery<Array<{ email: string }>>(
            api.search.accountsByEmail,
            {
                term: hackerEmail.split("@")[0],
            },
        );
        expect(searchResults.ok).toBe(true);
        expect(Array.isArray(searchResults.data)).toBe(true);

        const searchEmpty = await runQuery<Record<string, never>>(
            api.search.accountsByEmail,
            {
                term: `nope-${Date.now()}`,
            },
        );
        expect(searchEmpty.ok).toBe(true);

        const statusUpdate = await runMutation<{}>(api.hackers.updateStatus, {
            id: hackerId,
            status: "Accepted",
        });
        expect(statusUpdate.ok).toBe(true);

        const statusCount = await runQuery<{ count: number }>(
            api.emails.statusCount,
            {
                status: "Accepted",
            },
        );
        expect(statusCount.ok).toBe(true);
        expect(statusCount.data?.count).toBeGreaterThanOrEqual(1);

        const sendStatusEmails = await runAction<{ success: number }>(
            api.emails.sendStatusEmails,
            {
                status: "Accepted",
            },
        );
        expect(sendStatusEmails.ok).toBe(true);
        expect(sendStatusEmails.data?.success).toBeGreaterThanOrEqual(1);

        const roleCreate = await runMutation<{ roleId: string }>(
            api.roles.create,
            {
                name: `role-${Date.now()}`,
                routes: [
                    {
                        uri: "/api/hacker/",
                        requestType: "POST",
                    },
                ],
            },
        );
        expect(roleCreate.ok).toBe(true);
        const roleId = roleCreate.data!.roleId;

        const rolesList = await runQuery<Array<{ _id: string }>>(
            api.auth.getRoles,
            {},
        );
        expect(rolesList.ok).toBe(true);
        expect(rolesList.data?.some((role) => role._id === roleId)).toBe(true);

        const roleBinding = await runMutation<{}>(api.accounts.assignRoles, {
            accountId,
            roleIds: [roleId],
        });
        expect(roleBinding.ok).toBe(true);

        const bindings = await runQuery<{ roles: Array<{ _id: string }> }>(
            api.auth.getRoleBindings,
            {
                accountId,
            },
        );
        expect(bindings.ok).toBe(true);
        expect(bindings.data?.roles.some((role) => role._id === roleId)).toBe(
            true,
        );
    });
});
