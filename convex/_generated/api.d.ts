/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin_bootstrap from "../admin/bootstrap.js";
import type * as admin_settings from "../admin/settings.js";
import type * as admin_team from "../admin/team.js";
import type * as auth_account from "../auth/account.js";
import type * as auth_internal from "../auth/internal.js";
import type * as auth_jwt from "../auth/jwt.js";
import type * as auth_node from "../auth/node.js";
import type * as auth_passwords from "../auth/passwords.js";
import type * as crons from "../crons.js";
import type * as dev_accounts from "../dev/accounts.js";
import type * as dev_courses from "../dev/courses.js";
import type * as dev_outbox from "../dev/outbox.js";
import type * as dev_people from "../dev/people.js";
import type * as dev_seed from "../dev/seed.js";
import type * as dev_testing from "../dev/testing.js";
import type * as emails_client from "../emails/client.js";
import type * as emails_events from "../emails/events.js";
import type * as emails_queue from "../emails/queue.js";
import type * as emails_send from "../emails/send.js";
import type * as http from "../http.js";
import type * as lib_accounts from "../lib/accounts.js";
import type * as lib_audit from "../lib/audit.js";
import type * as lib_commonPasswords from "../lib/commonPasswords.js";
import type * as lib_countries from "../lib/countries.js";
import type * as lib_env from "../lib/env.js";
import type * as lib_errors from "../lib/errors.js";
import type * as lib_guards from "../lib/guards.js";
import type * as lib_rateLimits from "../lib/rateLimits.js";
import type * as lib_tokens from "../lib/tokens.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "admin/bootstrap": typeof admin_bootstrap;
  "admin/settings": typeof admin_settings;
  "admin/team": typeof admin_team;
  "auth/account": typeof auth_account;
  "auth/internal": typeof auth_internal;
  "auth/jwt": typeof auth_jwt;
  "auth/node": typeof auth_node;
  "auth/passwords": typeof auth_passwords;
  crons: typeof crons;
  "dev/accounts": typeof dev_accounts;
  "dev/courses": typeof dev_courses;
  "dev/outbox": typeof dev_outbox;
  "dev/people": typeof dev_people;
  "dev/seed": typeof dev_seed;
  "dev/testing": typeof dev_testing;
  "emails/client": typeof emails_client;
  "emails/events": typeof emails_events;
  "emails/queue": typeof emails_queue;
  "emails/send": typeof emails_send;
  http: typeof http;
  "lib/accounts": typeof lib_accounts;
  "lib/audit": typeof lib_audit;
  "lib/commonPasswords": typeof lib_commonPasswords;
  "lib/countries": typeof lib_countries;
  "lib/env": typeof lib_env;
  "lib/errors": typeof lib_errors;
  "lib/guards": typeof lib_guards;
  "lib/rateLimits": typeof lib_rateLimits;
  "lib/tokens": typeof lib_tokens;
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

export declare const components: {
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
  r2: import("@convex-dev/r2/_generated/component.js").ComponentApi<"r2">;
};
