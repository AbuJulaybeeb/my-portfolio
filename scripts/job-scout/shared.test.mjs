import assert from "node:assert/strict";
import test from "node:test";
import { readSources } from "./shared.mjs";

const failing = (message) => ({ every: 60, read: async () => { throw new Error(message); } });

test("waits after a refusal, but retries a passing fault on the next run", async () => {
  const now = Date.parse("2027-01-02T12:00:00Z");
  const checked = {};
  const sources = { Refuses: failing("HTTP 403"), Drops: failing("fetch failed"), Works: { every: 60, read: async () => [{ title: "A" }] } };
  const first = await readSources(sources, checked, { now });
  assert.deepEqual(first.failed, ["Refuses", "Drops"]);
  assert.deepEqual(first.items, [{ title: "A", source: "Works" }]);
  assert.deepEqual((await readSources(sources, checked, { now: now + 7 * 60_000 })).failed, ["Drops"]);
  assert.deepEqual((await readSources(sources, checked, { now: now + 60 * 60_000 })).failed, ["Refuses", "Drops"]);
});
