// G4 Budget Meter: bounded input, bounded output, bounded daily volume.
export const LIMITS = {
  maxQuestionChars: 4000,
  maxHistoryTurns: 12,
  maxOutputTokens: 2400,
  maxSpecialists: 2,
  maxRevisions: 1,
  dailyRequestsPerClient: 60,
  dailyRequestsTotal: 3000,
};

export function checkInput(question: unknown, history: unknown): string | null {
  if (typeof question !== "string" || !question.trim()) return "question must be non-empty text";
  if (question.length > LIMITS.maxQuestionChars) return `question longer than ${LIMITS.maxQuestionChars} characters`;
  if (history !== undefined && !Array.isArray(history)) return "history must be a list";
  return null;
}

export function dayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}
