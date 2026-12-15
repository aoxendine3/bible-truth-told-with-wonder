// Deterministic Non-AI Handoff Controller implementing:
//   1. Contradiction Stop Rule (preserve legitimate scholarly disagreements; never silently pick a winner)
//   2. Three Independent Roles (Research, Validator, Witness — zero direct Validator<->Witness channel)
//   3. Immutable Audit History (Run 001, Run 002, ... preserved verbatim; never overwritten)
//   4. Bounded Retries & Honest Termination Policy (default maxAttempts = 2, configurable up to 3)
//   5. Five-Part Informed Rejection Package (unaltered request, evidence, explanation, ambiguities, assignment)

import { runGuards, type GuardReport } from "../fellowship.js";

export interface ContradictionFinding {
  preservedBothSides: boolean;
  issues: string[];
}

export interface RoleVerdict {
  role: "validator" | "witness";
  approved: boolean;
  reasons: string[];
  evidence: string[];
}

export interface FivePartRejectionPackage {
  originalRequest: string;
  rejectionEvidence: string[];
  rejectionExplanation: string;
  ambiguityClarification: string[];
  nextResearchAssignment: string;
}

export interface ImmutableAttemptRecord {
  runNumber: number;
  timestamp: string;
  researchText: string;
  guards: GuardReport;
  contradiction: ContradictionFinding;
  validator: RoleVerdict;
  witness: RoleVerdict;
  rejectionPackage: FivePartRejectionPackage | null;
  priorRejectionsReferenced: number[];
}

export interface ControlledHandoffResult {
  status: "APPROVED" | "BOUNDED_STOP";
  finalText: string;
  attempts: ReadonlyArray<ImmutableAttemptRecord>;
  maxAttempts: number;
  honestReport: {
    attemptedRuns: number;
    established: string[];
    unresolved: string[];
    whyRejected: string[];
  };
}

const ONE_SIDED_CERTAINTY = /\b(undoubtedly|unquestionably|proves beyond doubt|settled fact|100% certain|no scholar doubts)\b/i;
const BOTH_SIDES_MARKERS = /\b(however|on the other hand|other scholars|critics|alternatively|counterargument|debated|\[Debated\]|\[Minority\]|disputed|some scholars)\b/i;
const CONTESTED_TOPIC = /\b(shroud of turin|mount ebal|tall el-hammam|sodom|darius the mede|exodus date|flood|authorship|contradict|disputed)\b/i;

/**
 * Contradiction Stop Rule: if the question or text touches a contested topic or
 * disagreement, both sides must be preserved rather than silently declaring a winner.
 */
export function evaluateContradictionStopRule(originalRequest: string, text: string): ContradictionFinding {
  const issues: string[] = [];
  const isContested = CONTESTED_TOPIC.test(originalRequest) || CONTESTED_TOPIC.test(text);
  const claimsCertainty = ONE_SIDED_CERTAINTY.test(text);
  const preservesBoth = BOTH_SIDES_MARKERS.test(text);

  if (isContested && !preservesBoth) {
    issues.push("Contradiction Stop Rule: contested topic presented without preserving supporting evidence for both sides.");
  }
  if (isContested && claimsCertainty) {
    issues.push("Contradiction Stop Rule: overconfident certainty language used on a contested or unresolvable disagreement.");
  }
  return { preservedBothSides: issues.length === 0, issues };
}

/**
 * Independent Validator role: checks guard compliance, source grounding,
 * contradiction acknowledgement, and direct answer relevance.
 */
export function runIndependentValidator(
  originalRequest: string,
  researchText: string,
  guards: GuardReport,
  contradiction: ContradictionFinding,
): RoleVerdict {
  const reasons: string[] = [];
  const evidence: string[] = [];

  if (!researchText.trim()) {
    reasons.push("Research output is empty.");
    evidence.push("length=0");
  }
  if (guards.problems.length > 0) {
    reasons.push(`Deterministic guards flagged ${guards.problems.length} issue(s).`);
    evidence.push(...guards.problems);
  }
  if (!contradiction.preservedBothSides) {
    reasons.push("Contradiction Stop Rule violated.");
    evidence.push(...contradiction.issues);
  }
  const reqWords = originalRequest.toLowerCase().split(/\W+/).filter((w) => w.length > 4);
  if (reqWords.length > 0 && !reqWords.some((w) => researchText.toLowerCase().includes(w))) {
    reasons.push("Answer does not clearly address key terms from the original request.");
    evidence.push(`missing_terms_from:${reqWords.slice(0, 5).join(",")}`);
  }

  return { role: "validator", approved: reasons.length === 0, reasons, evidence };
}

/**
 * Independent Witness role: acts as another set of the user's eyes against the
 * UNALTERED original prompt and raw source evidence. Receives NO input from Validator
 * and can reject even when Validator approves.
 */
export function runIndependentWitness(
  unalteredOriginalRequest: string,
  researchText: string,
  rawSources: readonly string[],
): RoleVerdict {
  const reasons: string[] = [];
  const evidence: string[] = [];

  // Witness checks that raw sources provided were not silently contradicted or ignored when required
  if (rawSources.length > 0 && !/\[L:[a-z0-9_-]+\]/i.test(researchText)) {
    reasons.push("Witness rejection: raw library evidence was supplied, but no [L:id] citation appears in the answer.");
    evidence.push(`supplied_sources=${rawSources.join(",")}`);
  }
  // Witness checks for unlabelled absolute claims on contested topics independently of Validator
  if (CONTESTED_TOPIC.test(unalteredOriginalRequest) && ONE_SIDED_CERTAINTY.test(researchText)) {
    reasons.push("Witness rejection: answer collapses an active scholarly disagreement into one-sided certainty.");
    evidence.push("witness_contradiction_collapse");
  }
  // Witness checks for AI-theater / false-tool claims
  if (/\b(I searched the web|I browsed the internet|verified online just now)\b/i.test(researchText)) {
    reasons.push("Witness rejection: answer claims live web lookup despite offline house rules.");
    evidence.push("false_web_claim");
  }

  return { role: "witness", approved: reasons.length === 0, reasons, evidence };
}

/**
 * Build the Five-Part Informed Rejection Package required before routing back to Research.
 */
export function buildFivePartRejectionPackage(
  unalteredOriginalRequest: string,
  validator: RoleVerdict,
  witness: RoleVerdict,
): FivePartRejectionPackage {
  const evidence = [...validator.evidence, ...witness.evidence];
  const reasons = [...validator.reasons, ...witness.reasons];
  const ambiguities: string[] = [];

  if (CONTESTED_TOPIC.test(unalteredOriginalRequest)) {
    ambiguities.push("Topic involves legitimate scholarly disagreement; preserve both mainstream and minority evidence without inventing user intent.");
  }
  if (unalteredOriginalRequest.trim().length < 15) {
    ambiguities.push("Original request is brief; state scope assumptions explicitly rather than guessing.");
  }

  return {
    originalRequest: unalteredOriginalRequest,
    rejectionEvidence: evidence,
    rejectionExplanation: reasons.join(" | "),
    ambiguityClarification: ambiguities,
    nextResearchAssignment:
      "Revise the research response using only approved [L:id] library citations, valid Scripture references, explicit [Consensus]/[Debated]/[Minority] labels, and balanced preservation of both sides where disagreement exists. Resolve every evidence item listed above.",
  };
}

/**
 * Deterministic Non-AI Handoff Controller:
 * - Never alters verdicts from Validator or Witness.
 * - Preserves an immutable, append-only history of every run (001, 002, ...).
 * - Enforces bounded retries (default 2, capped at 3) and returns an honest report on stop.
 */
export async function runControlledHandoff(params: {
  originalRequest: string;
  rawSources: readonly string[];
  maxAttempts?: number;
  researchFn: (attemptNumber: number, rejection: FivePartRejectionPackage | null) => Promise<string>;
  validatorOverride?: (req: string, text: string, guards: GuardReport, c: ContradictionFinding) => RoleVerdict;
  witnessOverride?: (req: string, text: string, rawSources: readonly string[]) => RoleVerdict;
}): Promise<ControlledHandoffResult> {
  const maxAttempts = Math.min(3, Math.max(1, params.maxAttempts ?? 2));
  const attempts: ImmutableAttemptRecord[] = [];
  let lastRejection: FivePartRejectionPackage | null = null;
  let finalText = "";

  for (let run = 1; run <= maxAttempts; run++) {
    const researchText = await params.researchFn(run, lastRejection);
    finalText = researchText;
    const guards = runGuards(researchText);
    const contradiction = evaluateContradictionStopRule(params.originalRequest, researchText);

    // Validator and Witness run strictly independently with zero cross-communication
    const validator = (params.validatorOverride ?? runIndependentValidator)(
      params.originalRequest,
      researchText,
      guards,
      contradiction,
    );
    const witness = (params.witnessOverride ?? runIndependentWitness)(
      params.originalRequest,
      researchText,
      params.rawSources,
    );

    const bothApproved = validator.approved && witness.approved;
    const rejectionPackage = bothApproved
      ? null
      : buildFivePartRejectionPackage(params.originalRequest, validator, witness);

    const priorRejectionsReferenced = attempts
      .filter((a) => a.rejectionPackage !== null)
      .map((a) => a.runNumber);

    const record: ImmutableAttemptRecord = Object.freeze({
      runNumber: run,
      timestamp: new Date().toISOString(),
      researchText,
      guards,
      contradiction,
      validator: Object.freeze({ ...validator }),
      witness: Object.freeze({ ...witness }),
      rejectionPackage: rejectionPackage ? Object.freeze({ ...rejectionPackage }) : null,
      priorRejectionsReferenced: Object.freeze(priorRejectionsReferenced) as number[],
    });
    attempts.push(record);

    if (bothApproved) {
      return {
        status: "APPROVED",
        finalText,
        attempts: Object.freeze([...attempts]),
        maxAttempts,
        honestReport: {
          attemptedRuns: attempts.length,
          established: ["All deterministic guards, independent Validator, and independent Witness approved."],
          unresolved: [],
          whyRejected: [],
        },
      };
    }

    lastRejection = rejectionPackage;
  }

  // Bounded stop: return honest termination report
  const last = attempts[attempts.length - 1];
  const established: string[] = [];
  if (last.guards.scripture.problems.length === 0) established.push("Scripture references validated.");
  if (last.guards.citations.problems.length === 0) established.push("Library citations validated.");
  if (last.contradiction.preservedBothSides) established.push("Scholarly disagreements preserved.");

  return {
    status: "BOUNDED_STOP",
    finalText,
    attempts: Object.freeze([...attempts]),
    maxAttempts,
    honestReport: {
      attemptedRuns: attempts.length,
      established,
      unresolved: last.rejectionPackage?.rejectionEvidence ?? [],
      whyRejected: [
        ...(last.validator.approved ? [] : last.validator.reasons),
        ...(last.witness.approved ? [] : last.witness.reasons),
      ],
    },
  };
}
