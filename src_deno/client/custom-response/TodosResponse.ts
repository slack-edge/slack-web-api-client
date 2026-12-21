// deno-lint-ignore-file ban-unused-ignore no-explicit-any no-empty-interface

import type { SlackAPIResponse } from "../response.ts";

/**
 * A user's to-do as returned by `todos.*`. Fields that don't apply are left out
 * (e.g. a manual to-do has no `channel_id`, `message_ts`, or `permalink`).
 * @see https://docs.slack.dev/reference/methods/todos.list
 */
export interface Todo {
  /** Opaque ID; doesn't follow the format of other Slack IDs. */
  id?: string;
  title?: string;
  status?: "pending" | "completed" | "snoozed" | string;
  date_created?: number;
  date_due?: number;
  date_completed?: number;
  date_snoozed_until?: number;
  source_type?: "manual" | "message" | "file" | "salesforce_task" | string;
  channel_id?: string;
  message_ts?: string;
  permalink?: string;
}

export type TodosCreateResponse = SlackAPIResponse & {
  ok: boolean;
  error?: string;
  needed?: string;
  provided?: string;
  warning?: string;

  todo?: Todo;
};

export type TodosUpdateResponse = SlackAPIResponse & {
  ok: boolean;
  error?: string;
  needed?: string;
  provided?: string;
  warning?: string;

  todo?: Todo;
};

export type TodosListResponse = SlackAPIResponse & {
  ok: boolean;
  error?: string;
  needed?: string;
  provided?: string;
  warning?: string;

  todos?: Todo[];
  response_metadata?: {
    next_cursor?: string;
    messages?: string[];
    warnings?: string[];
  };
};
