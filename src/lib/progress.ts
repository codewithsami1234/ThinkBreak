import { MISCONCEPTIONS, getMisconception, type ConceptId } from "./misconceptions";

export interface Session { id: string; ts: number; kind: "break" | "lab" | "proof"; title: string; detail: string; xp: number; /** exact misconception id or lab id this entry belongs to */ ref?: string }
export interface Attempt { ts: number; score: number; passed: boolean }
export interface ProgressState {
  xp: number;
  streak: number;
  lastDay: string | null;
  discovered: string[];
  corrected: string[];
  labs: string[];
  attempts: Record<string, Attempt[]>;
  badges: string[];
  sessions: Session[];
  /** ISO day keys on which learning activity happened */
  days: string[];
}

export const EMPTY: ProgressState = { xp: 0, streak: 0, lastDay: null, discovered: [], corrected: [], labs: [], attempts: {}, badges: [], sessions: [], days: [] };

/** Every XP source is once-only per item: discovery per misconception, lab per experiment, one first-try credit and one pass per misconception. */
export const XP = { discover: 10, lab: 15, proofPass: 40, proofTry: 5 } as const;
export const LEVEL_XP = 100;
export const LAB_COUNT = 6;
export const LAB_TITLES: Record<string, string> = { constant: "Constant function", derivative: "Derivative explorer", integration: "Integration explorer", function: "Function explorer", limit: "Limit explorer", product: "Product rule explorer" };
export const level = (xp: number) => Math.floor(xp / LEVEL_XP) + 1;

export const BADGES: { id: string; title: string; desc: string; test: (s: ProgressState) => boolean }[] = [
  { id: "first-break", title: "First crack", desc: "Surface your first misconception.", test: (s) => s.discovered.length >= 1 },
  { id: "experimenter", title: "Experimenter", desc: "Complete 2 lab experiments.", test: (s) => s.labs.length >= 2 },
  { id: "lab-rat", title: "Full bench", desc: `Complete all ${LAB_COUNT} lab experiments.`, test: (s) => s.labs.length >= LAB_COUNT },
  { id: "rebuilt", title: "Rebuilt", desc: "Pass a transfer assessment.", test: (s) => s.corrected.length >= 1 },
  { id: "streak-3", title: "Three-day run", desc: "Learn on 3 days in a row.", test: (s) => s.streak >= 3 },
  { id: "all-four", title: "Clean sweep", desc: "Verify every supported misconception.", test: (s) => s.corrected.length >= MISCONCEPTIONS.length },
];

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function touchStreak(s: ProgressState, now: Date): ProgressState {
  const today = dayKey(now);
  if (s.lastDay === today) return s;
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  const streak = s.lastDay === dayKey(y) ? s.streak + 1 : 1;
  return { ...s, streak, lastDay: today, days: [...s.days, today].slice(-60) };
}

export type Event =
  | { type: "discover"; misconceptionId: string }
  | { type: "lab"; labId: string }
  | { type: "proof"; misconceptionId: string; score: number; passed: boolean };

export interface Result { state: ProgressState; xpGained: number; newBadges: string[]; note: string }

let counter = 0;
const sid = (now: Date) => `${now.getTime()}-${counter++}`;

export function applyEvent(prev: ProgressState, ev: Event, now = new Date()): Result {
  let s = touchStreak(prev, now);
  let xp = 0;
  let note = "";
  const push = (kind: Session["kind"], title: string, detail: string, gained: number, ref: string) => {
    s = { ...s, sessions: [{ id: sid(now), ts: now.getTime(), kind, title, detail, xp: gained, ref }, ...s.sessions].slice(0, 60) };
  };
  if (ev.type === "discover") {
    const m = getMisconception(ev.misconceptionId);
    if (!m) return { state: prev, xpGained: 0, newBadges: [], note: "" };
    const first = !s.discovered.includes(m.id);
    xp = first ? XP.discover : 0;
    if (first) s = { ...s, discovered: [...s.discovered, m.id] };
    note = first ? "Misconception discovered" : "Already discovered. No XP repeated.";
    push("break", m.name, first ? "Misconception surfaced" : "Revisited (no repeat XP)", xp, m.id);
  } else if (ev.type === "lab") {
    const first = !s.labs.includes(ev.labId);
    xp = first ? XP.lab : 0;
    if (first) s = { ...s, labs: [...s.labs, ev.labId] };
    note = first ? "Experiment completed" : "Experiment already completed. No XP repeated.";
    push("lab", `Experiment: ${LAB_TITLES[ev.labId] ?? ev.labId}`, first ? "Completed" : "Repeated (no repeat XP)", xp, ev.labId);
  } else {
    const m = getMisconception(ev.misconceptionId);
    if (!m) return { state: prev, xpGained: 0, newBadges: [], note: "" };
    const already = s.corrected.includes(m.id);
    const prior = s.attempts[m.id] ?? [];
    const last = prior[prior.length - 1];
    if (last && now.getTime() - last.ts < 1500 && last.score === ev.score && last.passed === ev.passed) return { state: prev, xpGained: 0, newBadges: [], note: "Duplicate submission ignored" };
    xp = ev.passed ? (already ? 0 : XP.proofPass) : prior.length === 0 ? XP.proofTry : 0;
    const attempts = [...prior, { ts: now.getTime(), score: ev.score, passed: ev.passed }];
    s = { ...s, attempts: { ...s.attempts, [m.id]: attempts } };
    if (ev.passed && !already) s = { ...s, corrected: [...s.corrected, m.id] };
    note = ev.passed ? (already ? "Already verified earlier" : "Transfer assessment passed") : "Not verified yet. Review and try again.";
    push("proof", m.name, `Assessment ${ev.score}/3 ${ev.passed ? "passed" : "not passed"}`, xp, m.id);
  }
  s = { ...s, xp: s.xp + xp };
  const earned = BADGES.filter((b) => !s.badges.includes(b.id) && b.test(s)).map((b) => b.id);
  if (earned.length) s = { ...s, badges: [...s.badges, ...earned] };
  return { state: s, xpGained: xp, newBadges: earned, note };
}

export type NodeStatus = "mastered" | "practice" | "prereq" | "explored" | "untouched";

/** Concept graph. Status is derived only from recorded evidence. */
export const CONCEPT_GRAPH: { id: ConceptId; label: string; needs: ConceptId[]; blurb: string }[] = [
  { id: "functions", label: "Functions", needs: [], blurb: "A rule assigning exactly one output to each input. Everything else builds on reading and evaluating functions." },
  { id: "limits", label: "Limits", needs: ["functions"], blurb: "What value f(x) approaches as x approaches a point. The language behind continuity and derivatives." },
  { id: "continuity", label: "Continuity", needs: ["limits"], blurb: "A function with no jumps or holes: its limit at a point equals its value there." },
  { id: "derivatives", label: "Derivatives", needs: ["continuity"], blurb: "The instantaneous rate of change of a function: the slope of the tangent line." },
  { id: "optimization", label: "Critical points", needs: ["derivatives"], blurb: "Points where f′ = 0 or is undefined. Candidates for maxima and minima, classified by sign changes." },
  { id: "integration", label: "Integration", needs: ["derivatives"], blurb: "Accumulation of a quantity over an interval, with sign. Linked to derivatives by the Fundamental Theorem." },
];

export function conceptStatus(s: ProgressState, id: ConceptId): { status: NodeStatus; detail: string } {
  const ms = MISCONCEPTIONS.filter((m) => m.concept === id);
  const labExplored = id === "functions" && s.labs.includes("function");
  if (ms.length) {
    const fixed = ms.filter((m) => s.corrected.includes(m.id)).length;
    const found = ms.filter((m) => s.discovered.includes(m.id) && !s.corrected.includes(m.id)).length;
    if (fixed === ms.length) return { status: "mastered", detail: `Verified through transfer assessment (${fixed}/${ms.length}).` };
    if (found) return { status: "practice", detail: `${found} misconception${found > 1 ? "s" : ""} found but not yet verified.` };
    if (fixed) return { status: "explored", detail: `${fixed}/${ms.length} verified. Keep going.` };
  }
  if (labExplored) return { status: "explored", detail: "Explored in the Function Explorer. Not formally assessed." };
  const prereqGaps = CONCEPT_GRAPH.find((n) => n.id === id)!.needs.filter((p) => !isSolid(s, p));
  return { status: "untouched", detail: ms.length ? "No evidence yet. Break a belief about it to begin." : "ThinkBreak has no assessment for this concept yet." + (prereqGaps.length ? "" : "") };
}

function isSolid(s: ProgressState, id: ConceptId): boolean {
  const st = conceptStatus0(s, id);
  return st === "mastered" || st === "explored";
}
function conceptStatus0(s: ProgressState, id: ConceptId): NodeStatus {
  const ms = MISCONCEPTIONS.filter((m) => m.concept === id);
  if (ms.length && ms.every((m) => s.corrected.includes(m.id))) return "mastered";
  if (ms.some((m) => s.corrected.includes(m.id)) || (id === "functions" && s.labs.includes("function"))) return "explored";
  if (ms.some((m) => s.discovered.includes(m.id))) return "practice";
  return "untouched";
}

/** Marks an in-progress concept whose prerequisite has no evidence at all. */
export function missingPrereqs(s: ProgressState, id: ConceptId): ConceptId[] {
  const node = CONCEPT_GRAPH.find((n) => n.id === id)!;
  const active = conceptStatus0(s, id) !== "untouched";
  return active ? node.needs.filter((p) => conceptStatus0(s, p) === "untouched") : [];
}

export function nextChallenge(s: ProgressState) {
  const open = MISCONCEPTIONS.find((m) => s.discovered.includes(m.id) && !s.corrected.includes(m.id));
  if (open) return { kind: "proof" as const, m: open, text: `Verify your fix: ${open.name}`, href: `/proof?m=${open.id}` };
  const fresh = MISCONCEPTIONS.find((m) => !s.discovered.includes(m.id));
  if (fresh) return { kind: "break" as const, m: fresh, text: `Test a belief about ${fresh.topic.toLowerCase()}`, href: `/break?m=${fresh.id}` };
  return null;
}

export type AssessStatus = "not-started" | "found" | "attempted" | "verified";
export function assessStatus(s: ProgressState, mid: string): AssessStatus {
  if (s.corrected.includes(mid)) return "verified";
  if ((s.attempts[mid] ?? []).length) return "attempted";
  return s.discovered.includes(mid) ? "found" : "not-started";
}

/** Ordered learning recommendations derived only from recorded evidence. */
export function recommendations(s: ProgressState): { text: string; href: string; why: string }[] {
  const out: { text: string; href: string; why: string }[] = [];
  for (const m of MISCONCEPTIONS) {
    const st = assessStatus(s, m.id);
    if (st === "attempted") out.push({ text: `Retry: ${m.name}`, href: `/proof?m=${m.id}`, why: "Your last assessment was not verified. A new transfer problem is waiting." });
    else if (st === "found") out.push({ text: `Explore: ${m.name}`, href: `/lab?lab=${m.labId}`, why: s.labs.includes(m.labId) ? "You explored it. Prove the fix with an assessment." : "You found this misconception. Test it in the experiment first." });
  }
  const fresh = MISCONCEPTIONS.find((m) => assessStatus(s, m.id) === "not-started");
  if (fresh) out.push({ text: `Test a belief: ${fresh.topic}`, href: `/break?m=${fresh.id}`, why: "No evidence yet for this idea." });
  return out;
}
