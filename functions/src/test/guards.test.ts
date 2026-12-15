import { test } from "node:test";
import assert from "node:assert/strict";
import { checkScripture, BOOKS } from "../guards/scripture.js";
import { checkCitations, LIBRARY } from "../guards/citation.js";
import { checkStatus } from "../guards/status.js";
import { checkInput } from "../guards/budget.js";
import { makeSeal, verifyChain, type Seal } from "../guards/notary.js";

test("canon has 66 books and 1189 chapters", () => {
  assert.equal(Object.keys(BOOKS).length, 66);
  assert.equal(Object.values(BOOKS).reduce((a, b) => a + b, 0), 1189);
});

test("scripture: real references pass", () => {
  const r = checkScripture("See Daniel 5:30-31, 2 Kings 18:13, Ps. 119:176, II Kings 25 and Jude 1:3.");
  assert.deepEqual(r.problems, []);
  assert.equal(r.refs.length, 5);
  assert.equal(r.refs[3].book, "2 Kings");
});

test("scripture: invented chapters and books are caught", () => {
  const r = checkScripture("As Daniel 15:2 and Revelation 23:1 say, and Jude 2:1.");
  assert.equal(r.problems.length, 3);
  assert.match(r.problems[0], /Daniel has 12 chapters/);
});

test("scripture: deuterocanon is labelled, not rejected", () => {
  const r = checkScripture("Compare 1 Maccabees 4:36 and Sirach 24:1.");
  assert.deepEqual(r.problems, []);
  assert.ok(r.refs.every((x) => x.note?.includes("deuterocanonical")));
});

test("scripture: ordinary words are not treated as references", () => {
  const r = checkScripture("Mark 3 friends sang a song 2 times; John 4 is also fine.");
  assert.equal(r.problems.length, 0);
});

test("citations: library ids pass, unknown ids and outside links fail", () => {
  const ok = checkCitations("See [L:dss_leon_levy] and https://www.stepbible.org/x");
  assert.deepEqual(ok.problems, []);
  const bad = checkCitations("See [L:made_up] and https://randomblog.example.com/post");
  assert.equal(bad.problems.length, 2);
});

test("library: ids unique, urls valid, every entry complete", () => {
  const ids = LIBRARY.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const r of LIBRARY) {
    assert.ok(r.title && r.description && r.category && r.access, r.id);
    assert.doesNotThrow(() => new URL(r.url), r.id);
  }
});

test("status: historical claims need a label", () => {
  assert.equal(checkStatus("The Tel Dan inscription dates to the 9th century BCE.").problems.length, 1);
  assert.equal(checkStatus("The Tel Dan inscription dates to the 9th century BCE [Consensus].").problems.length, 0);
  assert.equal(checkStatus("Grace is a gift.").problems.length, 0);
});

test("budget: rejects empty, oversized and malformed input", () => {
  assert.ok(checkInput("", []));
  assert.ok(checkInput("x".repeat(5000), []));
  assert.ok(checkInput("ok", "nope"));
  assert.equal(checkInput("Who was Belshazzar?", []), null);
});

test("notary: chain verifies, and any edit is detected", () => {
  const payloads = [{ q: "a" }, { q: "b" }, { q: "c" }];
  const seals: Seal[] = [];
  for (const p of payloads) seals.push(makeSeal(seals.at(-1) ?? null, p, "2026-12-14T00:00:00Z"));
  assert.deepEqual(verifyChain(seals, payloads), { ok: true });
  assert.deepEqual(verifyChain(seals, [{ q: "a" }, { q: "EDITED" }, { q: "c" }]), { ok: false, brokenAt: 1 });
  assert.equal(verifyChain([seals[0], seals[2]]).ok, false);
  const forged = { ...seals[1], at: "2027-01-01T00:00:00Z" };
  assert.equal(verifyChain([seals[0], forged, seals[2]]).ok, false);
});
