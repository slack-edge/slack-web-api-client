import { afterAll, afterEach, assert, beforeAll, describe, test } from "vitest";
import type { AnyManifestEvent, ManifestParams, RichTextBlock } from "../src/index";
import { SlackAPIClient } from "../src/index";

import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

/**
 * Responds to a single Slack API method with the given JSON body and captures
 * the urlencoded form body so individual fields can be asserted.
 */
function mockMethod(method: string, responseBody: Record<string, unknown>): { body: Promise<URLSearchParams> } {
  let resolveBody: (params: URLSearchParams) => void;
  const body = new Promise<URLSearchParams>((resolve) => {
    resolveBody = resolve;
  });
  server.use(
    http.post(`https://slack.com/api/${method}`, async ({ request }) => {
      resolveBody(new URLSearchParams(await request.text()));
      return HttpResponse.json(responseBody);
    }),
  );
  return { body };
}

describe("Add to Slack manager app methods", () => {
  test("apps.managedInstall serializes team_ids and scopes as CSV", async () => {
    const { body } = mockMethod("apps.managedInstall", {
      ok: true,
      app_id: "A0123456789",
      team_ids: ["T00000001", "T00000002"],
      api_access_tokens: { bot_access_token: "xoxb-managed" },
    });
    const client = new SlackAPIClient("xoxp-manager");
    const response = await client.apps.managedInstall({
      app_id: "A0123456789",
      team_ids: ["T00000001", "T00000002"],
      bot_scopes: ["chat:write", "commands"],
      exclude_future_workspaces: true,
    });
    const params = await body;
    assert.equal(params.get("app_id"), "A0123456789");
    assert.equal(params.get("team_ids"), "T00000001,T00000002");
    assert.equal(params.get("bot_scopes"), "chat:write,commands");
    assert.equal(params.get("exclude_future_workspaces"), "true");
    assert.equal(response.api_access_tokens?.bot_access_token, "xoxb-managed");
  });

  test("apps.managed.teamAccess.revoke, connectManager, disconnectManager and collaborators.* hit their endpoints", async () => {
    const client = new SlackAPIClient("xoxp-manager");

    const revoke = mockMethod("apps.managed.teamAccess.revoke", { ok: true });
    await client.apps.managed.teamAccess.revoke({ app_id: "A1", team_ids: ["T1", "T2"] });
    assert.equal((await revoke.body).get("team_ids"), "T1,T2");

    const connect = mockMethod("apps.connectManager", { ok: true });
    await client.apps.connectManager({ app_id: "A1" });
    assert.equal((await connect.body).get("app_id"), "A1");

    const disconnect = mockMethod("apps.disconnectManager", { ok: true });
    await client.apps.disconnectManager({ app_id: "A1" });
    assert.equal((await disconnect.body).get("app_id"), "A1");

    const add = mockMethod("apps.collaborators.add", { ok: true });
    await client.apps.collaborators.add({ app_id: "A1", user_id: "U1" });
    assert.equal((await add.body).get("user_id"), "U1");

    const list = mockMethod("apps.collaborators.list", { ok: true });
    await client.apps.collaborators.list({ app_id: "A1", limit: 10 });
    assert.equal((await list.body).get("limit"), "10");

    const remove = mockMethod("apps.collaborators.remove", { ok: true });
    await client.apps.collaborators.remove({ app_id: "A1", user_id: "U1" });
    assert.equal((await remove.body).get("app_id"), "A1");
  });

  test("apps.auth.external.get / delete", async () => {
    const client = new SlackAPIClient("xoxb-valid");
    const get = mockMethod("apps.auth.external.get", { ok: true, external_token: "secret" });
    await client.apps.auth.external.get({ external_token_id: "Et123", force_refresh: true });
    const getParams = await get.body;
    assert.equal(getParams.get("external_token_id"), "Et123");
    assert.equal(getParams.get("force_refresh"), "true");

    const del = mockMethod("apps.auth.external.delete", { ok: true });
    await client.apps.auth.external.delete({ provider_key: "google" });
    assert.equal((await del.body).get("provider_key"), "google");
  });
});

describe("admin.analytics.channels.* and admin.conversations Salesforce methods", () => {
  test("admin.analytics.channels.activity / metadata", async () => {
    const client = new SlackAPIClient("xoxp-admin");
    const activity = mockMethod("admin.analytics.channels.activity", { ok: true });
    await client.admin.analytics.channels.activity({ date: "2026-12-01", privacy: "all", channel_ids: ["C1", "C2"] });
    const activityParams = await activity.body;
    assert.equal(activityParams.get("date"), "2026-12-01");
    assert.equal(activityParams.get("privacy"), "all");
    assert.equal(activityParams.get("channel_ids"), "C1,C2");

    const metadata = mockMethod("admin.analytics.channels.metadata", { ok: true });
    await client.admin.analytics.channels.metadata();
    await metadata.body;
  });

  test("admin.conversations.createForObjects / linkObjects / unlinkObjects", async () => {
    const client = new SlackAPIClient("xoxp-admin");
    const create = mockMethod("admin.conversations.createForObjects", { ok: true, channel_id: "C1" });
    await client.admin.conversations.createForObjects({ object_id: "0019000000DmehKAAR", salesforce_org_id: "00DGC00000024hsuWY" });
    assert.equal((await create.body).get("salesforce_org_id"), "00DGC00000024hsuWY");

    const link = mockMethod("admin.conversations.linkObjects", { ok: true });
    await client.admin.conversations.linkObjects({ channel: "C1", record_id: "R1", salesforce_org_id: "O1" });
    assert.equal((await link.body).get("record_id"), "R1");

    const unlink = mockMethod("admin.conversations.unlinkObjects", { ok: true });
    await client.admin.conversations.unlinkObjects({ channel: "C1", new_name: "renamed" });
    assert.equal((await unlink.body).get("new_name"), "renamed");
  });
});

describe("oauth.v2 short token rotation and PKCE", () => {
  test("oauth.v2.beginShortTokenRotation / completeShortTokenRotation", async () => {
    const client = new SlackAPIClient();
    const begin = mockMethod("oauth.v2.beginShortTokenRotation", { ok: true });
    await client.oauth.v2.beginShortTokenRotation({ client_id: "111.222", client_secret: "s", token: "xoxp-old" });
    assert.equal((await begin.body).get("client_id"), "111.222");

    const complete = mockMethod("oauth.v2.completeShortTokenRotation", { ok: true });
    await client.oauth.v2.completeShortTokenRotation({
      client_id: "111.222",
      client_secret: "s",
      token: "xoxp-old",
      new_token: "xoxp-new",
    });
    assert.equal((await complete.body).get("new_token"), "xoxp-new");
  });

  test("oauth.v2.access accepts code_verifier without client_secret", async () => {
    const client = new SlackAPIClient();
    const access = mockMethod("oauth.v2.access", { ok: true });
    await client.oauth.v2.access({ client_id: "111.222", code: "c", code_verifier: "verifier" });
    const params = await access.body;
    assert.equal(params.get("code_verifier"), "verifier");
    assert.isNull(params.get("client_secret"));
  });
});

describe("slackbot.feedback.list / slackbot.traces.list", () => {
  test("send the time window and paging params", async () => {
    const client = new SlackAPIClient("xoxp-org-owner");
    const feedback = mockMethod("slackbot.feedback.list", { ok: true });
    await client.slackbot.feedback.list({ since: 1765000000, until: 1765100000, limit: 50 });
    const feedbackParams = await feedback.body;
    assert.equal(feedbackParams.get("since"), "1765000000");
    assert.equal(feedbackParams.get("until"), "1765100000");
    assert.equal(feedbackParams.get("limit"), "50");

    const traces = mockMethod("slackbot.traces.list", { ok: true, traces_data: { resourceSpans: [] } });
    const response = await client.slackbot.traces.list({ since: 1765000000, until: 1765100000, cursor: "abc" });
    assert.equal((await traces.body).get("cursor"), "abc");
    assert.deepEqual(response.traces_data?.resourceSpans, []);
  });
});

describe("Block Kit and manifest typing", () => {
  test("rich text file element and preformatted language", () => {
    const block: RichTextBlock = {
      type: "rich_text",
      elements: [
        { type: "rich_text_section", elements: [{ type: "file", file_id: "F123ABC456", text: "Spec", is_skill_invocation: false }] },
        { type: "rich_text_preformatted", language: "python", elements: [{ type: "text", text: "print('hi')" }] },
      ],
    };
    assert.equal(block.elements.length, 2);
  });

  test("managed_app_settings, OAuth fields and managed_app_deleted", () => {
    const event: AnyManifestEvent = "managed_app_deleted";
    const manifest: ManifestParams = {
      display_information: { name: "managed" },
      oauth_config: { scopes: { bot: ["commands"] }, pkce_enabled: true, is_enterprise_managed_auth_supported: true },
      settings: {
        event_subscriptions: { bot_events: [event] },
        managed_app_settings: {
          external_app_management_url: "https://example.com/apps/A0123456789",
          is_install_from_slack_disabled: true,
        },
      },
    };
    assert.equal(manifest.settings?.managed_app_settings?.is_install_from_slack_disabled, true);
  });
});
