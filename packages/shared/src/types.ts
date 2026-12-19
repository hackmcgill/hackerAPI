export type AccountType =
    | "Hacker"
    | "Volunteer"
    | "Staff"
    | "Hackboard"
    | "SponsorT1"
    | "SponsorT2"
    | "SponsorT3"
    | "SponsorT4"
    | "SponsorT5";

export type HackerStatus =
    | "None"
    | "Applied"
    | "Accepted"
    | "Waitlisted"
    | "Declined"
    | "Confirmed"
    | "Withdrawn"
    | "Checked-in";

export type AuthUser = {
    id: string;
    email: string;
    accountType: AccountType;
    displayName?: string;
};

export type SessionData = {
    userId?: string;
    email?: string;
    accountType?: AccountType;
    displayName?: string;
    token?: string;
};

export type DashboardMetric = {
    label: string;
    value: string | number;
    hint?: string;
};
