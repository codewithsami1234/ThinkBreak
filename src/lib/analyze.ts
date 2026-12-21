import { MISCONCEPTIONS, type Misconception, type Rule } from "./misconceptions";

/**
 * How diagnosis works (rule-based, NOT a language model):
 *  1. Each misconception has weighted cues. A rule is a candidate only if all of its `required` cues match
 *     and none of its `veto` patterns do (vetoes catch correct statements that share vocabulary).
 *  2. score = sum of the weights of matched cues (0..1). It is a cue-coverage score, NOT a probability.
 *  3. If one candidate clearly leads, it is reported. If two are close, or the best is weak, or only a near
 *     miss exists, the engine asks a clarifying question instead of guessing.
 */
export type Confidence = "pattern-match" | "partial-match" | "unsupported";
export interface Candidate { m: Misconception; score: number; matched: string[]; full: boolean }
export interface Analysis {
  status: "supported" | "clarify" | "unsupported" | "invalid";
  confidence: Confidence;
  score: number;
  misconception?: Misconception;
  candidates: Candidate[];
  question?: string;
  message: string;
  highlights: string[];
  /** true when the student gave a reason (because / since / so that ...), not only a claim */
  reasoned: boolean;
}

export const MIN_WORDS = 5;
export const STRONG = 0.75;
export const WEAK = 0.55;
export const AMBIGUITY_GAP = 0.12;

export function normalize(text: string): string {
  return text.toLowerCase().replace(/[‘’`´′]/g, "'").replace(/f\s*prime/g, "f'").replace(/\s+/g, " ").trim();
}

/** Remove "the derivative of f is zero"-type phrases so a conclusion about the FUNCTION can be checked separately. */
const DCLAIM = /(the )?(derivative|slope|rate of change)( of| for)?( a| the| any| this| that)?( function| f\s*\(x\)| f)?( at (a|that|the|some|this|any) (point|x|value))?( at x\s*=\s*\w+)?(\s*(?:is|equals?|=|are))?( always| everywhere| identically)?( equal to)?(\s*(?:zero|0))?/g;
export function residualOf(t: string): string {
  return t.replace(/f\s*'\s*(\([^)]*\))?/g, "derivative").replace(DCLAIM, " ").replace(/\s+/g, " ");
}

export function scoreRule(t: string, rule: Rule): { score: number; matched: string[]; full: boolean; vetoed: boolean } {
  if (rule.veto.some((v) => v.test(t))) return { score: 0, matched: [], full: false, vetoed: true };
  const residual = residualOf(t);
  const matched = rule.cues.filter((c) => c.re.test(c.residual ? residual : t)).map((c) => c.id);
  const score = Math.min(1, rule.cues.filter((c) => matched.includes(c.id)).reduce((a, c) => a + c.w, 0));
  const missing = rule.required.filter((r) => !matched.includes(r)).length;
  return { score, matched, full: missing === 0, vetoed: false };
}

function nearMiss(t: string, rule: Rule) {
  const r = scoreRule(t, rule);
  const missing = rule.required.filter((x) => !r.matched.includes(x)).length;
  return { ...r, missing };
}

const CAUSAL = /\b(because|since|due to|the reason|that'?s why|which means|so that|as the|given that)\b/;

function highlightsFor(original: string, m: Misconception, matched: string[]): string[] {
  const out: string[] = [];
  for (const c of m.rule.cues) {
    if (!matched.includes(c.id) || c.residual) continue;
    const mt = new RegExp(c.re.source, "i").exec(original);
    if (mt && mt[0].trim().length > 2 && mt[0].length < 60) out.push(original.slice(mt.index, mt.index + mt[0].length));
  }
  return Array.from(new Set(out));
}

export function analyze(text: string): Analysis {
  const base = { candidates: [] as Candidate[], score: 0, highlights: [] as string[], reasoned: false };
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < MIN_WORDS) return { ...base, status: "invalid", confidence: "unsupported", message: `Write at least ${MIN_WORDS} words explaining what you believe and why.` };
  const t = normalize(text);
  const reasoned = CAUSAL.test(t);
  const evald = MISCONCEPTIONS.map((m) => ({ m, r: nearMiss(t, m.rule) })).filter((x) => !x.r.vetoed);
  const full = evald.filter((x) => x.r.full).map((x) => ({ m: x.m, score: x.r.score, matched: x.r.matched, full: true }))
    .sort((a, b) => b.score - a.score || b.m.rule.required.length - a.m.rule.required.length);
  if (full.length) {
    const [top, second] = full;
    const close = second && top.score - second.score < AMBIGUITY_GAP;
    if (close) {
      return { ...base, reasoned, status: "clarify", confidence: "unsupported", score: top.score, candidates: full.slice(0, 3), message: "Your statement fits more than one idea in the library.", question: "Which of these is closest to what you mean?", highlights: [] };
    }
    if (top.score < WEAK) {
      return { ...base, reasoned, status: "clarify", confidence: "unsupported", score: top.score, candidates: [top], message: "Only weak evidence matched, so ThinkBreak won’t guess.", question: "Is this what you mean?", highlights: [] };
    }
    return { ...base, reasoned, status: "supported", confidence: top.score >= STRONG ? "pattern-match" : "partial-match", score: top.score, misconception: top.m, candidates: full.slice(0, 3), message: "Matched a known misconception rule.", highlights: highlightsFor(text, top.m, top.matched) };
  }
  const near = evald.filter((x) => x.r.missing === 1 && x.r.matched.includes(x.m.rule.key) && x.r.score >= 0.4).sort((a, b) => b.r.score - a.r.score).slice(0, 2)
    .map((x) => ({ m: x.m, score: x.r.score, matched: x.r.matched, full: false }));
  if (near.length) return { ...base, reasoned, status: "clarify", confidence: "unsupported", score: near[0].score, candidates: near, message: "Part of your statement resembles a known idea, but the key claim is unclear.", question: "Is one of these what you mean?", highlights: [] };
  return { ...base, reasoned, status: "unsupported", confidence: "unsupported", message: "ThinkBreak has no rule for this statement. That does not mean your reasoning is right or wrong. Try one of the supported examples or rephrase your claim as one clear sentence." };
}

/** Result when a student picks one of the clarifying options. Lower confidence label: it is the student's own confirmation. */
export function confirmed(m: Misconception): Analysis {
  return { status: "supported", confidence: "partial-match", score: 0, misconception: m, candidates: [], message: "You confirmed this is the idea you meant.", highlights: [], reasoned: true };
}

export const CONFIDENCE_HELP: Record<Confidence, string> = {
  "pattern-match": "Strong cue coverage: the key parts of a known rule all matched and nothing contradicted it. This is text matching, not understanding.",
  "partial-match": "Moderate cue coverage or you confirmed the match yourself. The rule might not describe exactly what you meant.",
  unsupported: "No rule matched, so no claim is made about your reasoning.",
};

/* ---------- explanation vs claim ---------- */
const STOP = new Set("the a an of to is it in on at and or if then that this be as are was for with by so can not no do does we you i there their its".split(" "));
const toks = (s: string) => normalize(s).replace(/[^a-z0-9'′]+/g, " ").split(" ").filter((w) => w && !STOP.has(w));
export function overlap(a: string, b: string): number {
  const A = new Set(toks(a)), B = new Set(toks(b));
  if (!A.size || !B.size) return 0;
  let inter = 0; A.forEach((w) => B.has(w) && inter++);
  return inter / Math.min(A.size, B.size);
}

export type ExplanationKind = "too-short" | "repeats-text" | "restates-misconception" | "claim-without-reason" | "reasoned";
/**
 * Classifies a student's explanation. `refs` are texts it must not merely repeat (the false claim, the question prompt).
 * "reasoned" only means it contains a cause/connection and is not a copy; it does NOT prove correctness.
 */
export function classifyExplanation(text: string, refs: string[], minWords = 12): { kind: ExplanationKind; overlap: number; words: number } {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const ov = Math.max(0, ...refs.map((r) => overlap(text, r)));
  if (words < minWords) return { kind: "too-short", overlap: ov, words };
  if (ov >= 0.7) return { kind: "repeats-text", overlap: ov, words };
  const a = analyze(text);
  if (a.status === "supported" && a.score >= WEAK) return { kind: "restates-misconception", overlap: ov, words };
  if (!/\b(because|since|so|therefore|which means|that is why|due to|as|when|if|while|but|whereas|instead|unlike)\b/.test(normalize(text))) return { kind: "claim-without-reason", overlap: ov, words };
  return { kind: "reasoned", overlap: ov, words };
}
