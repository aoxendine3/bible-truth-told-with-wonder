import { test } from "node:test";
import assert from "node:assert/strict";
import { gatherScripture, passageContext, fetchPassage } from "../sources.js";
import { checkCitations } from "../guards/citation.js";

const fake = (async (url: string) => {
  if (String(url).includes("broken")) throw new Error("offline");
  return { ok: true, json: async () => ({ reference: decodeURIComponent(String(url).split("/").pop()!.split("?")[0]), text: "In that night Belshazzar was slain.", translation_name: "World English Bible" }) };
}) as unknown as typeof fetch;

test("retrieval pulls only valid references, at most three", async () => {
  const ps = await gatherScripture("Compare Daniel 5:30, Daniel 99:1, Isaiah 45:1, Ezra 1:1 and Acts 2:1", fake);
  assert.deepEqual(ps.map((p) => p.ref), ["Daniel 5:30", "Isaiah 45:1", "Ezra 1:1"]);
});

test("retrieval fails soft when offline", async () => {
  assert.equal(await fetchPassage("broken 1:1", fake), null);
});

test("retrieved context cites a library source the guard accepts", async () => {
  const ctx = passageContext(await gatherScripture("Daniel 5:30", fake));
  assert.match(ctx, /\[L:bible_api\]/);
  assert.deepEqual(checkCitations(ctx).problems, []);
});

test("evidence sheet: matched by keyword, every source is in the library", async () => {
  const { evidenceFor } = await import("../sources.js");
  const { LIBRARY } = await import("../guards/citation.js");
  const ev = (await import("../evidence.json", { with: { type: "json" } })).default;
  const ids = new Set(LIBRARY.map((r) => r.id));
  for (const e of ev.items) assert.ok(ids.has(e.source), e.name);
  assert.deepEqual(evidenceFor("Who was Belshazzar?").map((e) => e.name), ["Nabonidus Cylinders from Ur"]);
});

test("citation guard: malformed forms and uncited claims are flagged", () => {
  assert.equal(checkCitations("The Cyrus Cylinder (L:[british_museum]) says...").problems.length, 1);
  assert.match(checkCitations("Archaeology shows it.").problems[0], /no library source/);
});
