import { afterAll, afterEach, assert, beforeAll, describe, test } from "vitest";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";
import { SlackAPIClient, type AnyMessageBlock, type ContainerBlock } from "../src/index";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

function captureRequests(): Record<string, Record<string, string>> {
  const requests: Record<string, Record<string, string>> = {};
  server.use(
    http.post("https://slack.com/api/:method", async ({ params, request }) => {
      requests[String(params.method)] = Object.fromEntries(new URLSearchParams(await request.text()));
      return HttpResponse.json({ ok: true, upload_url: "https://files.slack.com/upload/v1/abc", file_id: "F1", files: [{ id: "F1" }] });
    }),
    http.post("https://files.slack.com/upload/v1/abc", () => HttpResponse.text("OK")),
  );
  return requests;
}

const description: AnyMessageBlock[] = [
  { type: "rich_text", elements: [{ type: "rich_text_section", elements: [{ type: "text", text: "Tasks" }] }] },
];

describe("Params that were typed under a name Slack does not accept", () => {
  test("slackLists.items.delete takes id and deleteMultiple takes ids", async () => {
    const requests = captureRequests();
    const client = new SlackAPIClient("xoxb-valid");
    await client.slackLists.items.delete({ list_id: "F1", id: "Rec1" });
    await client.slackLists.items.deleteMultiple({ list_id: "F1", ids: ["Rec1", "Rec2"] });
    assert.deepEqual(requests["slackLists.items.delete"], { list_id: "F1", id: "Rec1" });
    assert.deepEqual(requests["slackLists.items.deleteMultiple"], { list_id: "F1", ids: "Rec1,Rec2" });
  });

  test("slackLists.create and update take description_blocks", async () => {
    const requests = captureRequests();
    const client = new SlackAPIClient("xoxb-valid");
    await client.slackLists.create({ name: "Tasks", description_blocks: description });
    await client.slackLists.update({ id: "F1", description_blocks: description });
    assert.deepEqual(JSON.parse(requests["slackLists.create"].description_blocks), description);
    assert.deepEqual(JSON.parse(requests["slackLists.update"].description_blocks), description);
  });

  test("files.uploadV2 sends alt_text as alt_txt", async () => {
    const requests = captureRequests();
    const client = new SlackAPIClient("xoxb-valid");
    await client.files.uploadV2({ filename: "a.png", content: "x", alt_text: "A bridge" });
    assert.equal(requests["files.getUploadURLExternal"].alt_txt, "A bridge");
    await client.files.uploadV2({ filename: "a.png", content: "x" });
    assert.notProperty(requests["files.getUploadURLExternal"], "alt_txt");
  });
});

describe("Documented params that were missing", () => {
  test("are sent as documented", async () => {
    const requests = captureRequests();
    const client = new SlackAPIClient("xoxb-valid");
    await client.chat.startStream({ channel: "C1", thread_ts: "1.1", username: "Bot", icon_emoji: ":robot_face:" });
    await client.chat.stopStream({ channel: "C1", ts: "1.2", session_status: "suspended" });
    await client.assistant.threads.setStatus({ channel_id: "D1", thread_ts: "1.1", status: "thinking", username: "Bot" });
    await client.apps.manifest.create({ manifest: "{}", generate_app_token: true });
    await client.conversations.canvases.create({ channel_id: "C1", title: "Notes" });
    await client.usergroups.list({ team_id: "T1" });
    await client.slackLists.items.list({ list_id: "F1", include_list: true });
    assert.deepEqual(requests["chat.startStream"], {
      channel: "C1",
      thread_ts: "1.1",
      username: "Bot",
      icon_emoji: ":robot_face:",
    });
    assert.equal(requests["chat.stopStream"].session_status, "suspended");
    assert.equal(requests["assistant.threads.setStatus"].username, "Bot");
    assert.equal(requests["apps.manifest.create"].generate_app_token, "true");
    assert.deepEqual(requests["conversations.canvases.create"], { channel_id: "C1", title: "Notes" });
    assert.equal(requests["usergroups.list"].team_id, "T1");
    assert.equal(requests["slackLists.items.list"].include_list, "true");
  });

  test("container block accepts rich_text_title and has_header_divider", () => {
    const block: ContainerBlock = {
      type: "container",
      rich_text_title: {
        type: "rich_text",
        elements: [{ type: "rich_text_section", elements: [{ type: "text", text: "Title", style: { bold: true } }] }],
      },
      has_header_divider: true,
      child_blocks: [{ type: "divider" }],
    };
    assert.isUndefined(block.title);
  });
});
