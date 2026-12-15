import { test } from "node:test";
import assert from "node:assert/strict";
import { route, runTurn, AGENTS, systemFor, type Generate } from "../fellowship.js";

test("team: one orchestrator, ten specialists, unique keys and ids", () => {
  assert.equal(AGENTS.filter((a) => a.kind === "orchestrator").length, 1);
  assert.equal(AGENTS.filter((a) => a.kind === "specialist").length, 10);
  assert.equal(new Set(AGENTS.map((a) => a.key)).size, AGENTS.length);
  assert.equal(new Set(AGENTS.map((a) => a.id)).size, AGENTS.length);
});

test("routing is deterministic and keyword-based", () => {
  assert.deepEqual(route("What does the Dead Sea Scrolls Isaiah manuscript show?").keys.includes("textual_criticism"), true);
  assert.deepEqual(route("Tell me about the Cyrus Cylinder inscription").keys.sort(), ["ancient_history", "archaeology"]);
  assert.deepEqual(route("hello there").keys, ["study_mentor"]);
  assert.deepEqual(route("anything", "theology").keys, ["theology"]);
  assert.deepEqual(route("anything", "fellow").keys, ["study_mentor"]);
  assert.deepEqual(route("Who was Belshazzar?"), route("Who was Belshazzar?"));
});

test("every system prompt carries the house rules and the library", () => {
  const s = systemFor("archaeology", "x");
  assert.match(s, /House rules/);
  assert.match(s, /\[L:dss_leon_levy\]/);
});

test("a turn revises once when guards object, then passes", async () => {
  const calls: string[] = [];
  const fake: Generate = async (_sys, contents) => {
    const last = contents.at(-1)!.text;
    calls.push(last.slice(0, 30));
    if (last.startsWith("The fellowship's guards")) {
      return { text: "Belshazzar appears in Daniel 5:1 [Consensus], see [L:livius].", tokens: 10 };
    }
    return { text: "Belshazzar appears in Daniel 15:1, see [L:fake_source]. The chronicle dated to 539 BCE.", tokens: 10 };
  };
  const r = await runTurn(fake, "Who was Belshazzar in Babylon?", []);
  assert.deepEqual(r.route.keys, ["ancient_history"]);
  assert.equal(r.sections[0].revised, true);
  assert.deepEqual(r.guards.problems, []);
  assert.equal(r.tokens, 20);
  assert.equal(calls.length, 2);
});

test("multi-specialist turns end in a synthesis", async () => {
  const fake: Generate = async (sys) => ({ text: sys.startsWith("You are the Senior") ? "Synthesis [L:british_museum]." : "Part [L:oracc].", tokens: 1 });
  const r = await runTurn(fake, "Cyrus Cylinder inscription", []);
  assert.equal(r.sections.length, 2);
  assert.equal(r.answer, "Synthesis [L:british_museum].");
  assert.equal(r.tokens, 3);
});
