import { afterAll, afterEach, assert, beforeAll, describe, test } from "vitest";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";
import { SlackAPIClient } from "../src/index";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

describe("slackbot.skillSets.* and code channel view/property updates", () => {
  test("calls the slackbot.skillSets.* endpoints", async () => {
    const called: string[] = [];
    const bodies: Record<string, string> = {};
    server.use(
      http.post("https://slack.com/api/:method", async ({ params, request }) => {
        const method = String(params.method);
        called.push(method);
        bodies[method] = await request.text();
        return HttpResponse.json({ ok: true });
      }),
    );
    const client = new SlackAPIClient("xoxb-valid");
    await client.slackbot.skillSets.create({ display_name: "Sales toolkit", description: "Skills for calls" });
    await client.slackbot.skillSets.delete({ skill_set_id: "F1" });
    await client.slackbot.skillSets.info({ skill_set_id: "F1" });
    await client.slackbot.skillSets.list();
    await client.slackbot.skillSets.list({ filter: "editable", limit: 10 });
    await client.slackbot.skillSets.update({ skill_set_id: "F1", display_name: "Renamed" });
    await client.slackbot.skillSets.items.add({ skill_set_id: "F1", skill_ids: ["F2", "F3"] });
    await client.slackbot.skillSets.items.remove({ skill_set_id: "F1", skill_ids: ["F2"] });
    await client.slackbot.skillSets.library.add({ skill_set_id: "F1" });
    await client.slackbot.skillSets.library.remove({ skill_set_id: "F1" });
    assert.deepEqual(called, [
      "slackbot.skillSets.create",
      "slackbot.skillSets.delete",
      "slackbot.skillSets.info",
      "slackbot.skillSets.list",
      "slackbot.skillSets.list",
      "slackbot.skillSets.update",
      "slackbot.skillSets.items.add",
      "slackbot.skillSets.items.remove",
      "slackbot.skillSets.library.add",
      "slackbot.skillSets.library.remove",
    ]);
    assert.equal(new URLSearchParams(bodies["slackbot.skillSets.items.add"]).get("skill_ids"), "F2,F3");
  });

  test("accepts list / file_id views and pr_status", async () => {
    const bodies: Record<string, URLSearchParams> = {};
    server.use(
      http.post("https://slack.com/api/:method", async ({ params, request }) => {
        bodies[String(params.method)] = new URLSearchParams(await request.text());
        return HttpResponse.json({ ok: true });
      }),
    );
    const client = new SlackAPIClient("xoxb-valid");
    await client.agents.conversations.setView({ channel_id: "C1", type: "list", list_id: "F9" });
    assert.equal(bodies["agents.conversations.setView"].get("list_id"), "F9");
    await client.agents.conversations.setView({ channel_id: "C1", view_key: "report.html", file_id: "F8" });
    assert.equal(bodies["agents.conversations.setView"].get("file_id"), "F8");
    await client.agents.conversations.setProperties({ channel_id: "C1", code_channel: { pr_status: "draft" } });
    assert.equal(bodies["agents.conversations.setProperties"].get("code_channel"), JSON.stringify({ pr_status: "draft" }));
  });
});
