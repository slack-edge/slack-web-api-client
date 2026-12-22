import { afterAll, afterEach, assert, beforeAll, describe, test } from "vitest";
import type { AnyEventType, AnyManifestEvent, StaticSelect } from "../src/index";
import { SlackAPIClient } from "../src/index";

import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

const client = new SlackAPIClient("xoxp-valid");

/** Mocks one method, runs the call, and returns the urlencoded params Slack would receive. */
async function sentParams(method: string, call: () => Promise<unknown>): Promise<Record<string, string>> {
  let sent: Record<string, string> | undefined;
  server.use(
    http.post(`https://slack.com/api/${method}`, async ({ request }) => {
      sent = Object.fromEntries(new URLSearchParams(await request.text()));
      return HttpResponse.json({ ok: true });
    }),
  );
  await call();
  assert.isDefined(sent, `${method} was not called`);
  return sent!;
}

describe("new Web API methods", () => {
  const { admin, functions, workflows } = client;
  const ids = { user_ids: ["U1", "U2"], channel_ids: ["C1", "C2"] };
  const csv = { user_ids: "U1,U2", channel_ids: "C1,C2" };

  const cases: [string, () => Promise<unknown>, Record<string, string>][] = [
    [
      "admin.analytics.members.activity",
      () => admin.analytics.members.activity({ member_types: ["org_admins", "invited"], user_ids: ["U1"], limit: 10 }),
      { member_types: "org_admins,invited", user_ids: "U1", limit: "10" },
    ],
    ["admin.analytics.members.metadata", () => admin.analytics.members.metadata(), {}],
    ["admin.analytics.messages.activity", () => admin.analytics.messages.activity({ channel: "C1" }), { channel: "C1" }],
    [
      "admin.analytics.messages.metadata",
      () => admin.analytics.messages.metadata({ channel: "C1", oldest_ts: "1.2" }),
      { channel: "C1", oldest_ts: "1.2" },
    ],
    ["admin.analytics.slackbot.skills", () => admin.analytics.slackbot.skills({ date: "2026-12-01" }), { date: "2026-12-01" }],
    ["admin.analytics.slackbot.tools", () => admin.analytics.slackbot.tools(), {}],
    ["admin.apps.permissions.add", () => admin.apps.permissions.add({ app_id: "A1", ...ids }), { app_id: "A1", ...csv }],
    ["admin.apps.permissions.list", () => admin.apps.permissions.list({ app_id: "A1" }), { app_id: "A1" }],
    [
      "admin.apps.permissions.remove",
      () => admin.apps.permissions.remove({ app_id: "A1", usergroup_ids: ["S1", "S2"] }),
      { app_id: "A1", usergroup_ids: "S1,S2" },
    ],
    [
      "admin.apps.permissions.set",
      () =>
        admin.apps.permissions.set({
          app_id: "A1",
          permission_type: "everyone",
          channel_restriction_mode: "specific_channels",
          channel_ids: ["C1"],
        }),
      { app_id: "A1", permission_type: "everyone", channel_restriction_mode: "specific_channels", channel_ids: "C1" },
    ],
    ["admin.audit.anomaly.allow.getItem", () => admin.audit.anomaly.allow.getItem(), {}],
    [
      "admin.audit.anomaly.allow.updateItem",
      () => admin.audit.anomaly.allow.updateItem({ trusted_cidr: ["8.8.8.8/24", "8.8.4.4/22"], trusted_asns: [34245] }),
      { trusted_cidr: '["8.8.8.8/24","8.8.4.4/22"]', trusted_asns: "[34245]" },
    ],
    [
      "admin.audit.anomaly.allow.updateItem",
      () => admin.audit.anomaly.allow.updateItem({ trusted_cidr: [] }),
      { trusted_cidr: "[]" }, // trusted_asns is left out, not sent as "undefined"
    ],
    [
      "admin.conversations.bulkSetExcludeFromSlackAi",
      () => admin.conversations.bulkSetExcludeFromSlackAi({ channel_ids: ["C1", "C2"], exclude: false }),
      { channel_ids: "C1,C2", exclude: "false" },
    ],
    [
      "admin.conversations.bulkSetProperties",
      () => admin.conversations.bulkSetProperties({ channel_ids: ["C1"], property: { exclude_from_slack_ai: true } }),
      { channel_ids: "C1", property: '{"exclude_from_slack_ai":true}' },
    ],
    [
      "admin.conversations.kick",
      () => admin.conversations.kick({ channel_id: "C1", user_ids: ["U1", "U2"] }),
      { channel_id: "C1", user_ids: "U1,U2" },
    ],
    ["admin.usergroups.addUsers", () => admin.usergroups.addUsers({ id: "S1", users: ["U1", "U2"] }), { id: "S1", users: "U1,U2" }],
    [
      "admin.usergroups.create",
      () => admin.usergroups.create({ name: "Marketing", is_visible: true }),
      { name: "Marketing", is_visible: "true" },
    ],
    ["admin.usergroups.fetch", () => admin.usergroups.fetch({ id: "S1" }), { id: "S1" }],
    [
      "admin.usergroups.removeTeams",
      () => admin.usergroups.removeTeams({ usergroup_id: "S1", team_ids: ["T1", "T2"] }),
      { usergroup_id: "S1", team_ids: "T1,T2" },
    ],
    ["admin.usergroups.removeUsers", () => admin.usergroups.removeUsers({ id: "S1", users: "U1" }), { id: "S1", users: "U1" }],
    ["admin.usergroups.update", () => admin.usergroups.update({ id: "S1", handle: "mktg" }), { id: "S1", handle: "mktg" }],
    [
      "admin.users.access.pause",
      () => admin.users.access.pause({ user_ids: ["U1", "U2"], reason: "leave" }),
      { user_ids: "U1,U2", reason: "leave" },
    ],
    ["admin.users.access.resume", () => admin.users.access.resume({ user_ids: ["U1"] }), { user_ids: "U1" }],
    ["admin.users.deactivate", () => admin.users.deactivate({ user_id: "U1" }), { user_id: "U1" }],
    [
      "functions.workflows.steps.responses.export",
      () => functions.workflows.steps.responses.export({ step_id: "0", workflow: "#/workflows/my-workflow", workflow_app_id: "A1" }),
      { step_id: "0", workflow: "#/workflows/my-workflow", workflow_app_id: "A1" },
    ],
    [
      "workflows.triggers.permissions.add",
      () => workflows.triggers.permissions.add({ trigger_id: "Ft1", ...ids }),
      { trigger_id: "Ft1", ...csv },
    ],
    ["workflows.triggers.permissions.list", () => workflows.triggers.permissions.list({ trigger_id: "Ft1" }), { trigger_id: "Ft1" }],
    [
      "workflows.triggers.permissions.remove",
      () => workflows.triggers.permissions.remove({ trigger_id: "Ft1", team_ids: ["T1", "T2"] }),
      { trigger_id: "Ft1", team_ids: "T1,T2" },
    ],
    [
      "workflows.triggers.permissions.set",
      () => workflows.triggers.permissions.set({ trigger_id: "Ft1", permission_type: "named_entities", org_ids: ["E1"] }),
      { trigger_id: "Ft1", permission_type: "named_entities", org_ids: "E1" },
    ],
  ];

  test.each(cases)("%s", async (method, call, expected) => {
    assert.deepEqual(await sentParams(method, call), expected);
  });

  test("admin.usergroups.uploadUsers sends the CSV as multipart/form-data", async () => {
    let contentType: string | null = null;
    let body = "";
    server.use(
      http.post("https://slack.com/api/admin.usergroups.uploadUsers", async ({ request }) => {
        contentType = request.headers.get("content-type");
        body = await request.text();
        return HttpResponse.json({ ok: true, successful_user_count: 1, invalid_users: [{ user_id: "U2", reason: "guest_user" }] });
      }),
    );
    const response = await admin.usergroups.uploadUsers({ id: "S1", file: new Blob(["U1,a@example.com\n"]) });
    assert.match(contentType!, /^multipart\/form-data/);
    assert.include(body, "U1,a@example.com");
    assert.match(body, /name="id"\r\n\r\nS1/);
    assert.equal(response.invalid_users?.[0].reason, "guest_user");
  });
});

describe("new params on existing methods", () => {
  test("admin.users.session.invalidate accepts user_id without team_id", async () => {
    const params = await sentParams("admin.users.session.invalidate", () =>
      client.admin.users.session.invalidate({ user_id: "U1", session_id: "123" }),
    );
    assert.deepEqual(params, { user_id: "U1", session_id: "123" });
  });

  test("admin.apps.config.lookup can filter by rich link preview type only", async () => {
    const params = await sentParams("admin.apps.config.lookup", () =>
      client.admin.apps.config.lookup({ rich_link_preview_types: ["no_preview", "all_details"] }),
    );
    assert.deepEqual(params, { rich_link_preview_types: "no_preview,all_details" });
  });

  test("files.uploadV2 passes username and icon to files.completeUploadExternal", async () => {
    server.use(
      http.post("https://slack.com/api/files.getUploadURLExternal", () =>
        HttpResponse.json({ ok: true, upload_url: "https://files.slack.com/upload/v1/x", file_id: "F1" }),
      ),
      http.post("https://files.slack.com/upload/v1/x", () => HttpResponse.text("OK")),
    );
    const params = await sentParams("files.completeUploadExternal", () =>
      client.files.uploadV2({ channel_id: "C1", filename: "a.txt", content: "a", username: "Reporter", icon_emoji: ":memo:" }),
    );
    assert.equal(params.username, "Reporter");
    assert.equal(params.icon_emoji, ":memo:");
    assert.notProperty(params, "icon_url");
  });
});

test("static_select accepts show_search_input", () => {
  const element: StaticSelect = {
    type: "static_select",
    action_id: "office_select",
    show_search_input: true,
    options: [{ text: { type: "plain_text", text: "Amsterdam" }, value: "ams" }],
  };
  assert.isTrue(element.show_search_input);
});

test("AnyManifestEvent includes message.session, user_profile_changed and user_status_changed", () => {
  const events: AnyManifestEvent[] = ["message.session", "user_profile_changed", "user_status_changed"];
  assert.lengthOf(events, 3);
  // Slack delivers message.session as a plain `message` event, so it is not an event type of its own.
  // @ts-expect-error
  const eventType: AnyEventType = "message.session";
  assert.isString(eventType);
});
