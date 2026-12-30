import assert from "node:assert/strict";
import { test } from "node:test";
import { ensureConnected, fetchReels } from "../src/instagram.js";

const ok = (data) => ({ resultType: "completed", error: null, logId: "log_test", data });

test("keeps only reels and follows every page", async () => {
  const calls = [];
  const pages = [
    ok({
      data: [
        { id: "1", media_product_type: "REELS", caption: "Stop scrolling\nmore", like_count: 0 },
        { id: "2", media_product_type: "FEED", caption: "A photo" },
      ],
      paging: { next: "https://example.test", cursors: { after: "abc" } },
    }),
    ok({ data: [{ id: "3", media_product_type: "REELS" }], paging: { cursors: { after: "end" } } }),
  ];
  const session = { execute: async (_slug, args) => (calls.push(args), pages.shift()) };

  const { reels, postCount } = await fetchReels(session);

  assert.equal(postCount, 3);
  assert.deepEqual(reels.map((r) => r.id), ["1", "3"]);
  assert.equal(reels[0].captionHook, "Stop scrolling");
  assert.equal(reels[0].likes, 0);
  assert.equal(reels[1].likes, null);
  assert.deepEqual(calls.map((c) => c.after), [undefined, "abc"]);
});

test("an account with no reels returns an empty list", async () => {
  const session = {
    execute: async () =>
      ok({ data: [{ id: "1", media_product_type: "FEED" }], paging: { cursors: { after: "x" } } }),
  };
  const { reels, postCount } = await fetchReels(session);
  assert.deepEqual([reels, postCount], [[], 1]);
});

test("a failed tool call reports the reason and log ID", async () => {
  const session = {
    execute: async () => ({ resultType: "failed", error: "expired", logId: "log_9", data: {} }),
  };
  await assert.rejects(fetchReels(session), /expired.*log_9/);
});

test("shows a Connect Link only when Instagram isn't connected", async () => {
  const links = [];
  const make = (isActive) => ({
    toolkits: async () => ({ items: [{ slug: "instagram", connection: { isActive } }] }),
    authorize: async () => ({ redirectUrl: "https://connect.test", waitForConnection: async () => {} }),
  });
  await ensureConnected(make(true), (l) => links.push(l));
  assert.deepEqual(links, []);
  await ensureConnected(make(false), (l) => links.push(l));
  assert.deepEqual(links, ["https://connect.test"]);
});
