import { deriv, simpson, type Fn } from "./math";
import { classifyExplanation } from "./analyze";
import { getMisconception } from "./misconceptions";

export interface AssessmentItem {
  misconceptionId: string;
  mc: { prompt: string; options: string[]; answer: number; why: string };
  explain: { prompt: string; /** each group needs at least one match */ rubric: { label: string; any: RegExp[] }[] };
  transfer: Transfer & { alt: Transfer };
}
export interface Transfer { prompt: string; answer: number; tol: number; why: string }

export const ASSESSMENTS: AssessmentItem[] = [
  {
    misconceptionId: "m-zero-derivative",
    mc: {
      prompt: "A parked car stays exactly 40 km from home. What is its velocity (the derivative of position)?",
      options: ["40 km/h", "0 km/h", "Undefined", "−40 km/h"],
      answer: 1,
      why: "Position never changes, so the rate of change is 0, even though the position value is 40.",
    },
    explain: {
      prompt: "In your own words, explain why the car's velocity is 0 even though its position is not 0.",
      rubric: [
        { label: "says the quantity does not change", any: [/constant|not chang|doesn'?t chang|no chang|unchang|same|stay|parked|still/] },
        { label: "links to rate of change / derivative / velocity", any: [/rate|slope|derivative|velocity|speed/] },
        { label: "separates value from rate", any: [/zero|\b0\b|not (the )?same|different|value|position/] },
      ],
    },
    transfer: { prompt: "A function f has f′(x) = 0 for every x, and f(2) = 11. What is f(100)?", answer: 11, tol: 1e-9, why: "f′ = 0 everywhere means f is constant, so f(100) = f(2) = 11." , alt: { prompt: "g′(x) = 0 for every x, and g(−3) = −8. What is g(10)?", answer: -8, tol: 1e-9, why: "g′ = 0 everywhere means g is constant, so g(10) = g(−3) = −8." } },
  },
  {
    misconceptionId: "m-product-rule",
    mc: {
      prompt: "Let f(x) = x and g(x) = x². What is (fg)′(1)?",
      options: ["2", "3", "1", "4"],
      answer: 1,
      why: "fg = x³ and (x³)′ = 3x², which is 3 at x = 1. The wrong rule f′g′ would give 1·2 = 2.",
    },
    explain: {
      prompt: "Explain why (fg)′ is not simply f′·g′.",
      rubric: [
        { label: "mentions product rule or two terms", any: [/product rule|two terms|both terms|each term|f'\s*g\s*\+|fg'|f\s*g'/] },
        { label: "mentions adding contributions", any: [/\+|plus|add|sum|both/] },
        { label: "refers to the factors changing", any: [/chang|rate|derivative|vary|varies/] },
      ],
    },
    transfer: {
      prompt: "Let h(x) = x²·(x + 1). Compute h′(2).",
      answer: 16,
      tol: 1e-6,
      why: "h′ = 2x(x+1) + x²·1. At x = 2: 4·3 + 4 = 16.",
    alt: { prompt: "Let k(x) = (x + 1)·x². Compute k′(1).", answer: 5, tol: 1e-6, why: "k′ = 1·x² + (x + 1)·2x. At x = 1: 1 + 4 = 5." } },
  },
  {
    misconceptionId: "m-critical-point",
    mc: {
      prompt: "For f(x) = x³ we have f′(0) = 0. At x = 0, the function has:",
      options: ["A local maximum", "A local minimum", "Neither: it keeps increasing", "No derivative"],
      answer: 2,
      why: "x³ increases on both sides of 0, so the flat tangent is not an extremum.",
    },
    explain: {
      prompt: "Explain how you can tell whether a point with f′(c) = 0 is a maximum, a minimum, or neither.",
      rubric: [
        { label: "mentions sign of the derivative / second derivative", any: [/sign|second derivative|f''|before and after|either side|both sides/] },
        { label: "mentions increasing or decreasing / change", any: [/increas|decreas|chang|switch|flip/] },
        { label: "mentions max/min/extremum", any: [/max|min|extrem|turning/] },
      ],
    },
    transfer: {
      prompt: "f(x) = x⁴ − 4x³ has f′(x) = 4x²(x − 3), so f′ = 0 at x = 0 and x = 3. How many of these points are local extrema?",
      answer: 1,
      tol: 1e-9,
      why: "f′ is negative on both sides of 0, so x = 0 is not an extremum. f′ changes from − to + at x = 3, a minimum. Exactly 1.",
    alt: { prompt: "f(x) = x³ − 3x² has f′(x) = 3x(x − 2), so f′ = 0 at x = 0 and x = 2. How many of these points are local extrema?", answer: 2, tol: 1e-9, why: "f′ changes + to − at 0 (a maximum) and − to + at 2 (a minimum). Both are extrema." } },
  },
  {
    misconceptionId: "m-negative-area",
    mc: {
      prompt: "What is ∫ from 0 to 2π of sin x dx?",
      options: ["4", "0", "2π", "−4"],
      answer: 1,
      why: "The positive area on [0, π] (equal to 2) cancels the negative area on [π, 2π] (equal to −2).",
    },
    explain: {
      prompt: "Explain why a definite integral can be zero or negative even though areas are positive.",
      rubric: [
        { label: "mentions below the axis / negative regions", any: [/below|negative|under the (x-)?axis/] },
        { label: "mentions cancelling or signed", any: [/cancel|signed|subtract|net|offset/] },
        { label: "mentions area or integral", any: [/area|integral/] },
      ],
    },
    transfer: { prompt: "Compute ∫ from 0 to 3 of (x − 1) dx.", answer: 1.5, tol: 1e-3, why: "∫(x − 1)dx = x²/2 − x. At 3: 4.5 − 3 = 1.5; at 0: 0. Result 1.5." , alt: { prompt: "Compute ∫ from 0 to 2 of (x − 3) dx.", answer: -4, tol: 1e-3, why: "∫(x − 3)dx = x²/2 − 3x. At 2: 2 − 6 = −4; at 0: 0. The integral is −4: the curve is below the axis." } },
  },
  {
    misconceptionId: "m-limit-undefined",
    mc: {
      prompt: "Let g(x) = (x² − 4)/(x − 2). g(2) is undefined. What is the limit of g(x) as x → 2?",
      options: ["It does not exist", "0", "4", "2"],
      answer: 2,
      why: "For x ≠ 2, g(x) = x + 2, which approaches 4 from both sides. The hole at x = 2 does not matter.",
    },
    explain: {
      prompt: "Explain why a limit can exist at a point where the function is undefined.",
      rubric: [
        { label: "says limits look at nearby values / approaching", any: [/approach|near|close|nearby|around|neighbo/] },
        { label: "says the value at the point is not used", any: [/not (the )?(value|used|matter)|doesn'?t matter|irrelevant|regardless|independent|at the point itself|at that point/] },
        { label: "mentions limit", any: [/limit/] },
      ],
    },
    transfer: { prompt: "Find the limit of (x² − 9)/(x − 3) as x → 3.", answer: 6, tol: 1e-6, why: "For x ≠ 3, (x² − 9)/(x − 3) = x + 3, which approaches 6." , alt: { prompt: "Find the limit of (x² − 4)/(x + 2) as x → −2.", answer: -4, tol: 1e-6, why: "For x ≠ −2, (x² − 4)/(x + 2) = x − 2, which approaches −4." } },
  },
  {
    misconceptionId: "m-continuous-differentiable",
    mc: {
      prompt: "Let f(x) = |x − 2|. At x = 2, the function is:",
      options: ["Differentiable with slope 0", "Differentiable with slope 1", "Continuous but not differentiable", "Not continuous"],
      answer: 2,
      why: "|x − 2| has no jump at 2, but the slope is −1 on the left and +1 on the right: a corner with no derivative.",
    },
    explain: {
      prompt: "Explain how a function can be continuous at a point without being differentiable there.",
      rubric: [
        { label: "mentions corner / one-sided slopes", any: [/corner|sharp|kink|left|right|one-sided|either side|both sides/] },
        { label: "mentions slope / tangent / derivative", any: [/slope|tangent|derivative/] },
        { label: "mentions no jump / continuity", any: [/continuous|no (jump|gap|break)|connected|unbroken/] },
      ],
    },
    transfer: { prompt: "f(x) = |x − 1| + |x − 4|. At how many points is f not differentiable?", answer: 2, tol: 1e-9, why: "Each absolute value creates a corner at its zero: x = 1 and x = 4. Everywhere else f is smooth." , alt: { prompt: "f(x) = |x| + |x − 2| + |x + 3|. At how many points is f not differentiable?", answer: 3, tol: 1e-9, why: "Each absolute value makes a corner at its zero: x = −3, 0 and 2. Everywhere else f is smooth." } },
  },
];

export const getAssessment = (id: string) => ASSESSMENTS.find((a) => a.misconceptionId === id);

export function checkMc(item: AssessmentItem, choice: number) {
  return { correct: choice === item.mc.answer, why: item.mc.why };
}

export type ExplLevel = "insufficient" | "repeats" | "partial" | "passed";
export function checkExplanation(item: AssessmentItem, text: string) {
  const claim = getMisconception(item.misconceptionId)?.belief ?? "";
  const cls = classifyExplanation(text, [claim, item.explain.prompt, item.mc.prompt]);
  const lower = text.toLowerCase();
  const results = item.explain.rubric.map((r) => ({ label: r.label, met: r.any.some((re) => re.test(lower)) }));
  const metCount = results.filter((r) => r.met).length;
  let level: ExplLevel; let feedback: string;
  if (cls.kind === "too-short") { level = "insufficient"; feedback = `Say more: explain WHY, in at least 12 words (you wrote ${cls.words}).`; }
  else if (cls.kind === "repeats-text") { level = "repeats"; feedback = "This mostly repeats the claim or the question. Explain why it is true or false instead of restating it."; }
  else if (cls.kind === "restates-misconception") { level = "repeats"; feedback = "This still states the false belief. Explain what is wrong with it, using what you saw in the experiment."; }
  else if (cls.kind === "claim-without-reason") { level = "partial"; feedback = "You gave a statement but no reason. Connect it with “because”, “so” or “which means”."; }
  else if (metCount >= 2) { level = "passed"; feedback = metCount === 3 ? "Your explanation covers the key ideas this rubric looks for." : "Your explanation covers most of the key ideas. One more would make it complete."; }
  else { level = "partial"; feedback = "There is some reasoning, but key ideas are missing. See the checklist."; }
  return { passed: level === "passed", level, feedback, words: cls.words, results, metCount, tooShort: cls.kind === "too-short" };
}

export function oldCheckExplanationUnused(item: AssessmentItem, text: string) {
  const t = text.toLowerCase();
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const results = item.explain.rubric.map((r) => ({ label: r.label, met: r.any.some((re) => re.test(t)) }));
  const metCount = results.filter((r) => r.met).length;
  const passed = words >= 12 && metCount >= 2;
  return { passed, words, results, tooShort: words < 12 };
}

export const pickTransfer = (item: AssessmentItem, variant: number): Transfer => (variant % 2 === 0 ? item.transfer : item.transfer.alt);
export function checkTransfer(item: AssessmentItem, raw: string, variant = 0) {
  const t = pickTransfer(item, variant);
  const value = Number(raw.trim().replace(",", "."));
  if (raw.trim() === "" || !Number.isFinite(value)) return { valid: false as const };
  return { valid: true as const, correct: Math.abs(value - t.answer) <= t.tol, why: t.why };
}

/** Independent numeric checks used by the tests to validate the answer key. */
export const ALT_KEY_CHECKS: Record<string, () => number> = {
  "m-zero-derivative": () => (Math.abs(deriv(() => -8, 10)) < 1e-9 ? -8 : NaN),
  "m-product-rule": () => deriv(((x: number) => (x + 1) * x * x) as Fn, 1),
  "m-critical-point": () => { const f: Fn = (x) => x ** 3 - 3 * x * x; return [0, 2].filter((c) => (f(c - 0.1) > f(c)) === (f(c + 0.1) > f(c))).length; },
  "m-negative-area": () => simpson((x) => x - 3, 0, 2),
  "m-limit-undefined": () => { const g: Fn = (x) => (x * x - 4) / (x + 2); return (g(-2 - 1e-7) + g(-2 + 1e-7)) / 2; },
  "m-continuous-differentiable": () => {
    const f: Fn = (x) => Math.abs(x) + Math.abs(x - 2) + Math.abs(x + 3);
    const h = 1e-6; let n = 0;
    for (let x = -5; x <= 10; x += 0.25) { const l = (f(x) - f(x - h)) / h, r = (f(x + h) - f(x)) / h; if (Math.abs(l - r) > 1e-3) n++; }
    return n;
  },
};

export const ANSWER_KEY_CHECKS: Record<string, () => number> = {
  "m-zero-derivative": () => (Math.abs(deriv(() => 11, 100)) < 1e-9 ? 11 : NaN), // f' = 0 everywhere => f constant => f(100) = f(2) = 11
  "m-product-rule": () => deriv(((x: number) => x * x * (x + 1)) as Fn, 2),
  "m-critical-point": () => {
    const f: Fn = (x) => x ** 4 - 4 * x ** 3;
    const crit = [0, 3];
    return crit.filter((c) => f(c - 0.1) > f(c) === f(c + 0.1) > f(c)).length;
  },
  "m-negative-area": () => simpson((x) => x - 1, 0, 3),
  "m-limit-undefined": () => { const g: Fn = (x) => (x * x - 9) / (x - 3); return (g(3 - 1e-7) + g(3 + 1e-7)) / 2; },
  "m-continuous-differentiable": () => {
    const f: Fn = (x) => Math.abs(x - 1) + Math.abs(x - 4);
    const h = 1e-6; let n = 0;
    for (let x = -5; x <= 10; x += 0.25) { const l = (f(x) - f(x - h)) / h, r = (f(x + h) - f(x)) / h; if (Math.abs(l - r) > 1e-3) n++; }
    return n;
  },
};
