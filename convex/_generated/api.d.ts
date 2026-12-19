/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as accounts from "../accounts.js";
import type * as auth from "../auth.js";
import type * as dashboard from "../dashboard.js";
import type * as emails from "../emails.js";
import type * as hackers from "../hackers.js";
import type * as lib_logging from "../lib/logging.js";
import type * as lib_response from "../lib/response.js";
import type * as lib_validators from "../lib/validators.js";
import type * as migrations from "../migrations.js";
import type * as roles from "../roles.js";
import type * as search from "../search.js";
import type * as settings from "../settings.js";
import type * as sponsors from "../sponsors.js";
import type * as teams from "../teams.js";
import type * as travel from "../travel.js";
import type * as volunteers from "../volunteers.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  accounts: typeof accounts;
  auth: typeof auth;
  dashboard: typeof dashboard;
  emails: typeof emails;
  hackers: typeof hackers;
  "lib/logging": typeof lib_logging;
  "lib/response": typeof lib_response;
  "lib/validators": typeof lib_validators;
  migrations: typeof migrations;
  roles: typeof roles;
  search: typeof search;
  settings: typeof settings;
  sponsors: typeof sponsors;
  teams: typeof teams;
  travel: typeof travel;
  volunteers: typeof volunteers;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
