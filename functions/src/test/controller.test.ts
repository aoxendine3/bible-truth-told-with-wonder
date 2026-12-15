import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateContradictionStopRule,
  runControlledHandoff,
  type RoleVerdict,
} from "../guards/controller.js";

test("contradiction stop rule flags one-sided certainty on contested topics and passes balanced view", () => {
  const bad = evaluateContradictionStopRule(
    "What is the evidence on the Shroud of Turin?",
    "This is a settled fact and proves beyond doubt the date of the cloth.",
  );
  assert.equal(bad.preservedBothSides, false);
  assert.ok(bad.issues.length >= 1);

  const good = evaluateContradictionStopRule(
    "What is the evidence on the Shroud of Turin?",
    "The 1988 radiocarbon testing dated a corner sample to 1260–1390 CE [Debated]. However, other scholars note textile and repair-patch questions that keep the debate active.",
  );
  assert.equal(good.preservedBothSides, true);
  assert.equal(good.issues.length, 0);
});

test("independent witness can reject even when validator approves, preserving immutable run history", async () => {
  const res = await runControlledHandoff({
    originalRequest: "Explain Daniel 5 and Belshazzar using the library.",
    rawSources: ["nabonidus-cylinders"],
    maxAttempts: 2,
    researchFn: async (attempt) => {
      if (attempt === 1) {
        // Passes basic scripture/status, but claims live web lookup so Witness rejects!
        return "Daniel 5:30 mentions Belshazzar [Consensus]. I searched the web and verified this [L:nabonidus-cylinders].";
      }
      return "Daniel 5:30 names Belshazzar as co-regent [Consensus] [L:nabonidus-cylinders].";
    },
    validatorOverride: (): RoleVerdict => ({ role: "validator", approved: true, reasons: [], evidence: [] }),
  });

  assert.equal(res.status, "APPROVED");
  assert.equal(res.attempts.length, 2);
  // Run 001 is preserved immutably with Validator=approved, Witness=rejected, and a 5-part rejection package
  assert.equal(res.attempts[0].runNumber, 1);
  assert.equal(res.attempts[0].validator.approved, true);
  assert.equal(res.attempts[0].witness.approved, false);
  assert.ok(res.attempts[0].rejectionPackage !== null);
  assert.equal(res.attempts[0].rejectionPackage!.originalRequest, "Explain Daniel 5 and Belshazzar using the library.");
  assert.ok(res.attempts[0].rejectionPackage!.nextResearchAssignment.length > 10);
  // Run 002 references Run 001's rejection
  assert.deepEqual(res.attempts[1].priorRejectionsReferenced, [1]);
  assert.equal(res.attempts[1].witness.approved, true);
});

test("bounded retries stop automatically and return an honest termination report", async () => {
  const res = await runControlledHandoff({
    originalRequest: "Evaluate the Mount Ebal folded lead object.",
    rawSources: ["mount-ebal"],
    maxAttempts: 2,
    researchFn: async () => "Mount Ebal is a settled fact with no scholar doubts.",
  });

  assert.equal(res.status, "BOUNDED_STOP");
  assert.equal(res.attempts.length, 2);
  assert.equal(res.honestReport.attemptedRuns, 2);
  assert.ok(res.honestReport.unresolved.length > 0);
  assert.ok(res.honestReport.whyRejected.length > 0);
});
