/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as accessPolicy from "../accessPolicy.js";
import type * as authenticatedUser from "../authenticatedUser.js";
import type * as automation from "../automation.js";
import type * as automationEventRequest from "../automationEventRequest.js";
import type * as hmacWebhook from "../hmacWebhook.js";
import type * as http from "../http.js";
import type * as idempotencyKey from "../idempotencyKey.js";
import type * as loanCalendar from "../loanCalendar.js";
import type * as loanView from "../loanView.js";
import type * as loanWebhookEnqueue from "../loanWebhookEnqueue.js";
import type * as loans from "../loans.js";
import type * as toolListingFields from "../toolListingFields.js";
import type * as tools from "../tools.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  accessPolicy: typeof accessPolicy;
  authenticatedUser: typeof authenticatedUser;
  automation: typeof automation;
  automationEventRequest: typeof automationEventRequest;
  hmacWebhook: typeof hmacWebhook;
  http: typeof http;
  idempotencyKey: typeof idempotencyKey;
  loanCalendar: typeof loanCalendar;
  loanView: typeof loanView;
  loanWebhookEnqueue: typeof loanWebhookEnqueue;
  loans: typeof loans;
  toolListingFields: typeof toolListingFields;
  tools: typeof tools;
  users: typeof users;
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
