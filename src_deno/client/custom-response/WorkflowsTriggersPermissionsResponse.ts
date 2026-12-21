// deno-lint-ignore-file ban-unused-ignore no-explicit-any no-empty-interface

import type { SlackAPIResponse } from "../response.ts";

// All four workflows.triggers.permissions.* methods return the same shape:
// https://docs.slack.dev/reference/methods/workflows.triggers.permissions.set
type WorkflowsTriggersPermissionsResponse = SlackAPIResponse & {
  ok: boolean;
  error?: string;
  needed?: string;
  provided?: string;
  warning?: string;
  permission_type?: "everyone" | "app_collaborators" | "named_entities";
  user_ids?: string[];
  channel_ids?: string[];
  team_ids?: string[];
  org_ids?: string[];
};

export type WorkflowsTriggersPermissionsAddResponse =
  WorkflowsTriggersPermissionsResponse;
export type WorkflowsTriggersPermissionsListResponse =
  WorkflowsTriggersPermissionsResponse;
export type WorkflowsTriggersPermissionsRemoveResponse =
  WorkflowsTriggersPermissionsResponse;
export type WorkflowsTriggersPermissionsSetResponse =
  WorkflowsTriggersPermissionsResponse;
