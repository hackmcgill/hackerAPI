"use strict";

const HACKATHON_NAME = "McHacks";

// constants kept in alphabetical order
// matches optional http://, https://, http:, https:, and optional www., and then matches for devpost.com and further parameters
const DEVPOST_REGEX =
    /^(http(s)?:(\/\/)?)?(www\.)?(([-a-zA-Z0-9@:%._\+~#=]{2,256}\.)?devpost\.com)\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)$/;
// from https://emailregex.com
const EMAIL_REGEX =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
const HACKER_STATUS_NONE = "None";
const HACKER_STATUS_APPLIED = "Applied";
const HACKER_STATUS_ACCEPTED = "Accepted";
const HACKER_STATUS_ACCEPTED_WAVE1 = "Accepted (Wave 1)";
const HACKER_STATUS_ACCEPTED_WAVE2 = "Accepted (Wave 2)";
const HACKER_STATUS_WAITLISTED = "Waitlisted";
const HACKER_STATUS_DECLINED = "Declined";
const HACKER_STATUS_CONFIRMED = "Confirmed";
const HACKER_STATUS_WITHDRAWN = "Withdrawn";
const HACKER_STATUS_CHECKED_IN = "Checked-in";
const HACKER_STATUSES = [
    HACKER_STATUS_NONE,
    HACKER_STATUS_APPLIED,
    HACKER_STATUS_ACCEPTED,
    HACKER_STATUS_ACCEPTED_WAVE1,
    HACKER_STATUS_ACCEPTED_WAVE2,
    HACKER_STATUS_WAITLISTED,
    HACKER_STATUS_CONFIRMED,
    HACKER_STATUS_WITHDRAWN,
    HACKER_STATUS_CHECKED_IN,
    HACKER_STATUS_DECLINED,
];

const HACKER_REVIEWER_STATUS_NONE = "None";
const HACKER_REVIEWER_STATUS_POOR = "Poor";
const HACKER_REVIEWER_STATUS_WEAK = "Weak";
const HACKER_REVIEWER_STATUS_AVERAGE = "Average";
const HACKER_REVIEWER_STATUS_STRONG = "Strong";
const HACKER_REVIEWER_STATUS_OUTSTANDING = "Outstanding";
const HACKER_REVIEWER_STATUS_WHITELIST = "Whitelist";
const HACKER_REVIEWER_STATUSES = [
    HACKER_REVIEWER_STATUS_NONE,
    HACKER_REVIEWER_STATUS_POOR,
    HACKER_REVIEWER_STATUS_WEAK,
    HACKER_REVIEWER_STATUS_AVERAGE,
    HACKER_REVIEWER_STATUS_STRONG,
    HACKER_REVIEWER_STATUS_OUTSTANDING,
    HACKER_REVIEWER_STATUS_WHITELIST,
];

const HACKER_REVIEWER_NAMES = [
    "Siva",
    "Shirley",
    "Ikram",
    "Doaa",
    "Jeffrey",
    "Clara",
    "Alex",
    "Aidan",
    "Arnav",
    "Jen",
    "Rémi",
    "Yueqian",
    "Emily",
    "Shuya",
    "Emma",
    "Yueran",
    "Julia",
    "Jimmy",
    "Dongshen",
    "Jaanya",
    "Julien",
    "Daniel",
    "Carolyn",
    "Jane",
    "Tavi",
    "Jamie",
    "Mona",
    "Choshika",
    "Jongmin",
    "Muhammad",
    "Prisha",
    "Amy",
    "Rhianna",
    "Ashley",
    "Lyland",
    "Inaya",
    "Janelle",
    "Sophie",
    "Belinda",
    "Mika",
];

// This date is Jan 6, 2020 00:00:00 GMT -0500
const APPLICATION_CLOSE_TIME = 1578286800000;

const CONFIRMATION_TYPE_INVITE = "Invite";
const CONFIRMATION_TYPE_ORGANIC = "Organic";
const CONFIRMATION_TYPES = [
    CONFIRMATION_TYPE_INVITE,
    CONFIRMATION_TYPE_ORGANIC,
];

const TRAVEL_STATUS_NONE = "None"; // Hacker has not been offered compensation for travelling
const TRAVEL_STATUS_BUS = "Bus"; // Hacker is taking bus to hackathon
const TRAVEL_STATUS_POLICY = "Policy"; // Hacker has been offer some reimbursement, but we are waiting for hacker to accept travel policy first
const TRAVEL_STATUS_OFFERED = "Offered"; // Hacker has been offered some amount of compensation for travelling, but we have not verified their reciepts yet
const TRAVEL_STATUS_VALID = "Valid"; // Hacker has been offered some amount of compensation for travelling and have uploaded reciepts which we have confirmed to be an approprate amount
const TRAVEL_STATUS_INVALID = "Invalid"; // Hacker has been offered some amount of compensation for travelling but have uploaded reciepts which we have confirmed to be an inapproprate amount
const TRAVEL_STATUS_CLAIMED = "Claimed"; // Hacker has been offered some amount of compensation and has recieved such the funds
const TRAVEL_STATUSES = [
    TRAVEL_STATUS_NONE,
    TRAVEL_STATUS_BUS,
    TRAVEL_STATUS_POLICY,
    TRAVEL_STATUS_OFFERED,
    TRAVEL_STATUS_VALID,
    TRAVEL_STATUS_INVALID,
    TRAVEL_STATUS_CLAIMED,
];

const SAMPLE_DIET_RESTRICTIONS = [
    "None",
    "Vegan",
    "Vegetarian",
    "Keto",
    "Gluten free",
    "Pescetarian",
    "Peanut allergy",
    "Milk allergy",
    "Egg allergy",
    "Allergy",
    "No beef",
    "No porc",
    "No fish",
    "No shellfish",
];

const HACKER = "Hacker";
const VOLUNTEER = "Volunteer";
const STAFF = "Staff";
const HACKBOARD = "Hackboard";
const SPONSOR = "Sponsor";

const SPONSOR_T1 = "SponsorT1";
const SPONSOR_T2 = "SponsorT2";
const SPONSOR_T3 = "SponsorT3";
const SPONSOR_T4 = "SponsorT4";
const SPONSOR_T5 = "SponsorT5";

// Enums (must match with frontend)
const JOB_INTERESTS = ["Internship", "Full Time", "None"];
const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const PREVIOUS_HACKATHONS = [0, 1, 2, 3, 4, 5];
const ATTENDANCE_PREFERENCES = ["Remote", "In Person"];

const ROLE_CATEGORIES = {
    SELF: ":self",
    ALL: ":all",
};
// enum of type of requests
const REQUEST_TYPES = {
    GET: "GET",
    POST: "POST",
    PATCH: "PATCH",
    DELETE: "DELETE",
    PUT: "PUT",
};

//Define names of the roles specifically associated with permission to create an account
const POST_ROLES = {};
POST_ROLES[HACKER] = "postHacker";
POST_ROLES[SPONSOR_T1] = "postSponsor";
POST_ROLES[SPONSOR_T2] = "postSponsor";
POST_ROLES[SPONSOR_T3] = "postSponsor";
POST_ROLES[SPONSOR_T4] = "postSponsor";
POST_ROLES[SPONSOR_T5] = "postSponsor";
POST_ROLES[VOLUNTEER] = "postVolunteer";
POST_ROLES[STAFF] = "postStaff";
POST_ROLES[HACKBOARD] = "Hackboard";

const USER_TYPES = [HACKER, VOLUNTEER, STAFF, HACKBOARD, SPONSOR];
const SPONSOR_TIERS = [
    SPONSOR_T1,
    SPONSOR_T2,
    SPONSOR_T3,
    SPONSOR_T4,
    SPONSOR_T5,
];
const EXTENDED_USER_TYPES = [
    HACKER,
    VOLUNTEER,
    STAFF,
    HACKBOARD,
    SPONSOR_T1,
    SPONSOR_T2,
    SPONSOR_T3,
    SPONSOR_T4,
    SPONSOR_T5,
];

// matches optional http://, https://, http:, https:, and optional www.
// matches the domain, and then optional route, path, query parameters
const URL_REGEX =
    /^(http(s)?:(\/\/)?)?(www\.)?([-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6})\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)$/;
const ANY_REGEX = /^.+$/;

const MAX_TEAM_SIZE = 4;

const WEEK_OF = "Week Of";

const EMAIL_SUBJECTS = {};
EMAIL_SUBJECTS[HACKER_STATUS_NONE] = `Get started on your application!`;
EMAIL_SUBJECTS[HACKER_STATUS_APPLIED] =
    `Thanks for applying to ${HACKATHON_NAME}!`;
EMAIL_SUBJECTS[HACKER_STATUS_ACCEPTED] = `Great update from ${HACKATHON_NAME}`;
EMAIL_SUBJECTS[HACKER_STATUS_ACCEPTED_WAVE1] =
    `Great update from ${HACKATHON_NAME}`;
EMAIL_SUBJECTS[HACKER_STATUS_ACCEPTED_WAVE2] =
    `Great update from ${HACKATHON_NAME}`;
EMAIL_SUBJECTS[HACKER_STATUS_DECLINED] = `Update from ${HACKATHON_NAME}`;
EMAIL_SUBJECTS[HACKER_STATUS_WAITLISTED] = `Update from ${HACKATHON_NAME}`;
EMAIL_SUBJECTS[HACKER_STATUS_CONFIRMED] =
    `Thanks for confirming your attendance to ${HACKATHON_NAME}`;
EMAIL_SUBJECTS[HACKER_STATUS_WITHDRAWN] = "Sorry to see you go";
EMAIL_SUBJECTS[HACKER_STATUS_CHECKED_IN] = `Welcome to ${HACKATHON_NAME}`;

EMAIL_SUBJECTS[WEEK_OF] = `Welcome to ${HACKATHON_NAME}`;

const CONFIRM_ACC_EMAIL_SUBJECT = `Confirm your ${HACKATHON_NAME} Account`;
const CREATE_ACC_EMAIL_SUBJECTS = {};
CREATE_ACC_EMAIL_SUBJECTS[HACKER] =
    `You've been invited to create a hacker account for ${HACKATHON_NAME}`;
CREATE_ACC_EMAIL_SUBJECTS[SPONSOR] =
    `You've been invited to create a sponsor account for ${HACKATHON_NAME}`;
CREATE_ACC_EMAIL_SUBJECTS[VOLUNTEER] =
    `You've been invited to create a volunteer account for ${HACKATHON_NAME}`;
CREATE_ACC_EMAIL_SUBJECTS[STAFF] =
    `You've been invited to create a staff account for ${HACKATHON_NAME}`;
CREATE_ACC_EMAIL_SUBJECTS[HACKBOARD] =
    `You've been invited to create a hackboard account for ${HACKATHON_NAME}`;

// The meals served at the event. Each account can receive each of them once.
const MEALS = [
    "Saturday Breakfast",
    "Saturday Lunch",
    "Saturday Dinner",
    "Sunday Breakfast",
    "Sunday Lunch",
];

const CACHE_TIMEOUT_STATS = 5 * 60 * 1000;
const CACHE_KEY_STATS = "hackerStats";

module.exports = {
    HACKATHON_NAME: HACKATHON_NAME,
    MEALS: MEALS,
    DEVPOST_REGEX: DEVPOST_REGEX,
    EMAIL_REGEX: EMAIL_REGEX,
    ANY_REGEX: ANY_REGEX,
    HACKER_STATUS_NONE: HACKER_STATUS_NONE,
    HACKER_STATUS_APPLIED: HACKER_STATUS_APPLIED,
    HACKER_STATUS_ACCEPTED: HACKER_STATUS_ACCEPTED,
    HACKER_STATUS_ACCEPTED_WAVE1: HACKER_STATUS_ACCEPTED_WAVE1,
    HACKER_STATUS_ACCEPTED_WAVE2: HACKER_STATUS_ACCEPTED_WAVE2,
    HACKER_STATUS_DECLINED: HACKER_STATUS_DECLINED,
    HACKER_STATUS_WAITLISTED: HACKER_STATUS_WAITLISTED,
    HACKER_STATUS_CONFIRMED: HACKER_STATUS_CONFIRMED,
    HACKER_STATUS_WITHDRAWN: HACKER_STATUS_WITHDRAWN,
    HACKER_STATUS_CHECKED_IN: HACKER_STATUS_CHECKED_IN,
    HACKER_REVIEWER_STATUS_NONE: HACKER_REVIEWER_STATUS_NONE,
    HACKER_REVIEWER_STATUS_POOR: HACKER_REVIEWER_STATUS_POOR,
    HACKER_REVIEWER_STATUS_WEAK: HACKER_REVIEWER_STATUS_WEAK,
    HACKER_REVIEWER_STATUS_AVERAGE: HACKER_REVIEWER_STATUS_AVERAGE,
    HACKER_REVIEWER_STATUS_STRONG: HACKER_REVIEWER_STATUS_STRONG,
    HACKER_REVIEWER_STATUS_OUTSTANDING: HACKER_REVIEWER_STATUS_OUTSTANDING,
    HACKER_REVIEWER_STATUS_WHITELIST: HACKER_REVIEWER_STATUS_WHITELIST,
    HACKER_STATUSES: HACKER_STATUSES,
    HACKER_REVIEWER_STATUSES: HACKER_REVIEWER_STATUSES,
    HACKER_REVIEWER_NAMES: HACKER_REVIEWER_NAMES,
    TRAVEL_STATUS_NONE: TRAVEL_STATUS_NONE,
    TRAVEL_STATUS_BUS: TRAVEL_STATUS_BUS,
    TRAVEL_STATUS_POLICY: TRAVEL_STATUS_POLICY,
    TRAVEL_STATUS_OFFERED: TRAVEL_STATUS_OFFERED,
    TRAVEL_STATUS_VALID: TRAVEL_STATUS_VALID,
    TRAVEL_STATUS_INVALID: TRAVEL_STATUS_INVALID,
    TRAVEL_STATUS_CLAIMED: TRAVEL_STATUS_CLAIMED,
    TRAVEL_STATUSES: TRAVEL_STATUSES,
    APPLICATION_CLOSE_TIME: APPLICATION_CLOSE_TIME,
    REQUEST_TYPES: REQUEST_TYPES,
    JOB_INTERESTS: JOB_INTERESTS,
    SHIRT_SIZES: SHIRT_SIZES,
    PREVIOUS_HACKATHONS: PREVIOUS_HACKATHONS,
    ATTENDANCE_PREFERENCES: ATTENDANCE_PREFERENCES,
    USER_TYPES: USER_TYPES,
    SPONSOR_TIERS: SPONSOR_TIERS,
    EXTENDED_USER_TYPES: EXTENDED_USER_TYPES,
    URL_REGEX: URL_REGEX,
    EMAIL_SUBJECTS: EMAIL_SUBJECTS,
    CREATE_ACC_EMAIL_SUBJECTS: CREATE_ACC_EMAIL_SUBJECTS,
    CONFIRM_ACC_EMAIL_SUBJECT: CONFIRM_ACC_EMAIL_SUBJECT,
    HACKER: HACKER,
    SPONSOR: SPONSOR,
    VOLUNTEER: VOLUNTEER,
    STAFF: STAFF,
    HACKBOARD: HACKBOARD,
    SPONSOR_T1: SPONSOR_T1,
    SPONSOR_T2: SPONSOR_T2,
    SPONSOR_T3: SPONSOR_T3,
    SPONSOR_T4: SPONSOR_T4,
    SPONSOR_T5: SPONSOR_T5,
    ROLE_CATEGORIES: ROLE_CATEGORIES,
    POST_ROLES: POST_ROLES,
    CACHE_TIMEOUT_STATS: CACHE_TIMEOUT_STATS,
    CACHE_KEY_STATS: CACHE_KEY_STATS,
    MAX_TEAM_SIZE: MAX_TEAM_SIZE,
    WEEK_OF: WEEK_OF,
    SAMPLE_DIET_RESTRICTIONS: SAMPLE_DIET_RESTRICTIONS,
    CONFIRMATION_TYPES: CONFIRMATION_TYPES,
    CONFIRMATION_TYPE_INVITE: CONFIRMATION_TYPE_INVITE,
    CONFIRMATION_TYPE_ORGANIC: CONFIRMATION_TYPE_ORGANIC,
};
