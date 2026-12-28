import { afterAll, afterEach, assert, beforeAll, describe, test } from "vitest";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";
import { type AnyManifestEvent, type ManifestParams, SlackAPIClient } from "../src/index";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

describe("todos.*, entity comments, oauth.v2.user.access, bookmark folders and manifest agent features", () => {
  test("calls the new endpoints and encodes their params", async () => {
    const called: string[] = [];
    const bodies: Record<string, URLSearchParams> = {};
    server.use(
      http.post("https://slack.com/api/:method", async ({ params, request }) => {
        const method = String(params.method);
        called.push(method);
        bodies[method] = new URLSearchParams(await request.text());
        if (method === "todos.list") {
          return HttpResponse.json({
            ok: true,
            todos: [{ id: "bWFudWFs", title: "Book travel", status: "pending", source_type: "manual" }],
          });
        }
        return HttpResponse.json({ ok: true });
      }),
    );
    const client = new SlackAPIClient("xoxp-valid");

    await client.todos.create({ title: "Book travel", date_due: 1753142400 });
    await client.todos.update({ todo_id: "bWFudWFs", status: "snoozed", date_snoozed_until: 1753200000 });
    const list = await client.todos.list({ status: "all", sort_by: "date_created", limit: 10 });
    assert.equal(list.todos?.[0].source_type, "manual");
    assert.equal(bodies["todos.update"].get("date_snoozed_until"), "1753200000");

    const comment = {
      id: "c1",
      sender: { user_id: "U1" },
      timestamp: 1741164235,
      comment: { value: "**hi**", format: "markdown" as const },
    };
    await client.entity.presentComments({ trigger_id: "T1", comments: [comment], can_post_comment: true });
    assert.deepEqual(JSON.parse(bodies["entity.presentComments"].get("comments") ?? ""), [comment]);
    await client.entity.presentComments({ trigger_id: "T1", comments: [], error: { status: "restricted" } });
    assert.equal(bodies["entity.presentComments"].get("error"), JSON.stringify({ status: "restricted" }));
    await client.entity.acknowledgeCommentAction({ trigger_id: "T2", comment });
    assert.deepEqual(JSON.parse(bodies["entity.acknowledgeCommentAction"].get("comment") ?? ""), comment);

    await client.oauth.v2.user.access({ client_id: "1.2", client_secret: "s", code: "c", code_verifier: "v" });
    assert.equal(bodies["oauth.v2.user.access"].get("code_verifier"), "v");

    await client.bookmarks.add({ channel_id: "C1", title: "Runbooks", type: "local_folder" });
    await client.bookmarks.list({ channel_id: "C1", include_folders: true });
    assert.equal(bodies["bookmarks.list"].get("include_folders"), "true");

    assert.deepEqual(called, [
      "todos.create",
      "todos.update",
      "todos.list",
      "entity.presentComments",
      "entity.presentComments",
      "entity.acknowledgeCommentAction",
      "oauth.v2.user.access",
      "bookmarks.add",
      "bookmarks.list",
    ]);
  });

  test("types the manifest agent/assistant/code channel features", () => {
    const manifest: ManifestParams = {
      display_information: { name: "Agent" },
      features: {
        agent_view: {
          agent_description: "Helps with code",
          suggested_prompts: [{ title: "Summarize", message: "Summarize this channel" }],
          actions: [{ name: "review", description: "Review a PR" }],
        },
        assistant_view: { assistant_description: "Legacy assistant" },
        code_channels: { enabled: true, suppress_mention_ephemeral: false },
      },
    };
    assert.isTrue(manifest.features?.code_channels?.enabled);
    const event: AnyManifestEvent = "user_guest_status_changed";
    assert.equal(event, "user_guest_status_changed");
  });
});
