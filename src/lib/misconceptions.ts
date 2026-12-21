import { deriv, simpson, totalArea, type Fn } from "./math";

export type ConceptId = "functions" | "limits" | "continuity" | "derivatives" | "optimization" | "integration";

export interface CounterexampleView {
  title: string;
  /** human-readable lines, every number below is computed at call time */
  lines: string[];
}

export interface Misconception {
  id: string;
  concept: ConceptId;
  topic: string;
  name: string;
  /** one-line statement of the false belief */
  belief: string;
  starter: string;
  whyFails: string;
  correct: string;
  gap: string;
  nextStep: string;
  labId: string;
  exclude?: RegExp[];
  /** weighted cues; `required` cue ids must all match; any `veto` match disqualifies the rule */
  rule: Rule;
  /** question asking the student to say what changed in their thinking */
  reflect: string;
  plot: () => PlotSpec;
  counterexample: () => CounterexampleView;
}

export interface Cue { id: string; re: RegExp; w: number; /** match against text with the derivative claim removed */ residual?: boolean }
export interface Rule { cues: Cue[]; required: string[]; /** the cue that expresses the false claim itself; near-miss clarification needs it */ key: string; veto: RegExp[] }
export interface PlotSpec {
  series: { fn: Fn; color: string; label: string; dashed?: boolean }[];
  x: [number, number];
  y?: [number, number];
  points?: { x: number; y: number; color: string; hollow?: boolean; label?: string }[];
  shade?: { fn: Fn; a: number; b: number; color: string };
}

const fmt = (n: number) => (Math.abs(n) < 1e-6 ? "0" : Number(n.toFixed(4)).toString());

const DERIV = /derivative|f\s*['′’]|slope|rate of change|d\/dx/;
const ZERO = /\bzero\b|\b0\b|=\s*0/;
const NEG = /not (necessarily |always )?(zero|0)|(doesn'?t|does not|don'?t|do not) (have to|mean|imply|guarantee)|not necessarily/;

export const MISCONCEPTIONS: Misconception[] = [
  {
    id: "m-zero-derivative",
    concept: "derivatives",
    topic: "Derivatives",
    name: "Zero rate of change means zero function value",
    belief: "If the derivative of a function is zero, the function itself must be zero.",
    starter: "If the derivative of a function is zero, the function itself must be zero.",
    whyFails:
      "The derivative measures how fast f changes, not how large f is. A function that never changes has rate of change 0 at every point, whatever value it holds.",
    correct:
      "f′(x) = 0 on an interval means f is constant there: f(x) = c. The constant c can be any number, so f′ = 0 says nothing about c being 0.",
    gap: "Distinguishing a function's value from its rate of change.",
    nextStep: "Slide the constant in the Constant Function Lab, then verify the idea with a transfer question.",
    labId: "constant",
    rule: { cues: [
      { id: "deriv", re: DERIV, w: 0.2 }, { id: "zero", re: ZERO, w: 0.2 },
      { id: "concl", re: /(function|f\s*\(x\)|\bf\b)[^.,;]{0,25}\b(must|has to|should|will|is|equals?|=)\s*(also\s*|then\s*)?(be\s*)?(equals?( to)?\s*)?(zero|0)\b/, w: 0.45, residual: true },
      { id: "cert", re: /\b(must|has to|always|so|then|means|implies|therefore)\b/, w: 0.15 },
    ], required: ["deriv", "zero", "concl"], key: "concl", veto: [NEG] },
    reflect: "Before: what did you think f′ = 0 told you about f? Now: what does it actually tell you?",
    plot: () => ({ x: [-4, 4], y: [-2, 8], series: [{ fn: () => 5, color: "#17243A", label: "f(x) = 5" }, { fn: () => 0, color: "#FF7868", label: "f′(x) = 0", dashed: true }] }),
    counterexample: () => {
      const f: Fn = () => 5;
      const xs = [-2, 0, 3];
      return {
        title: "f(x) = 5",
        lines: [
          `f(x) = 5 for every x, so f is not zero.`,
          ...xs.map((x) => `At x = ${x}: f(x) = ${f(x)}, f′(x) ≈ ${fmt(deriv(f, x))}`),
          "The derivative is 0 everywhere, yet the function equals 5.",
        ],
      };
    },
  },
  {
    id: "m-product-rule",
    concept: "derivatives",
    topic: "Derivatives",
    name: "Derivative of a product is the product of derivatives",
    belief: "The derivative of f(x)·g(x) is f′(x)·g′(x).",
    starter: "The derivative of a product is just the product of the derivatives, so (fg)' = f'g'.",
    whyFails:
      "A product's rate of change depends on how each factor changes while the other keeps its value. Both contributions must be added.",
    correct: "(fg)′ = f′g + fg′. The product rule adds two terms: change in f times g, plus f times change in g.",
    gap: "How rates of change combine when two quantities vary together.",
    nextStep: "Compare both formulas numerically in the Derivative Explorer, then try the transfer question.",
    labId: "product",
    rule: { cues: [
      { id: "prod", re: /product|multipl|\bfg\b|\(fg\)|f\s*[*·×]\s*g|f\(x\)\s*g\(x\)|times/, w: 0.2 }, { id: "deriv", re: DERIV, w: 0.15 },
      { id: "wrong", re: /product of (the |both |their |each |two )?derivatives|f'\s*(?:times\s*|[*·×]\s*)?g'|derivatives? (are |is |get |just )?multipl|multiply (the |both |their )?derivatives|just (the )?(multiply|derivative of each)|derivative of each (one )?(multipl|times)/, w: 0.45 },
      { id: "just", re: /\b(just|simply|only|same)\b/, w: 0.1 },
    ], required: ["prod", "deriv", "wrong"], key: "wrong", veto: [/f'\s*g\s*\+|\+\s*f\s*g'|two terms|first times (the )?derivative of (the )?second|not (just |simply |equal to |the product of )|isn'?t (just|simply|equal)|(doesn'?t|does not) (equal|work)|incorrect|common mistake/] },
    reflect: "Which term of the product rule did “multiply the derivatives” leave out, and why does it matter?",
    plot: () => ({ x: [-2, 3], series: [{ fn: (x) => 3 * x * x, color: "#17243A", label: "(fg)′ true = 3x²" }, { fn: (x) => 2 * x, color: "#FF7868", label: "f′·g′ = 2x (incorrect formula)", dashed: true }], points: [{ x: 1, y: 3, color: "#17243A", label: "true 3" }, { x: 1, y: 2, color: "#FF7868", label: "wrong 2" }] }),
    counterexample: () => {
      const f: Fn = (x) => x;
      const g: Fn = (x) => x * x;
      const fg: Fn = (x) => f(x) * g(x);
      const x0 = 1;
      const truth = deriv(fg, x0);
      const wrong = deriv(f, x0) * deriv(g, x0);
      return {
        title: "f(x) = x, g(x) = x²",
        lines: [
          "f(x)·g(x) = x³, so (fg)′(x) = 3x².",
          `At x = ${x0}: true (fg)′ ≈ ${fmt(truth)}`,
          `At x = ${x0}: f′·g′ ≈ ${fmt(deriv(f, x0))} · ${fmt(deriv(g, x0))} = ${fmt(wrong)}`,
          `${fmt(truth)} ≠ ${fmt(wrong)}, so the rule “multiply the derivatives” fails.`,
        ],
      };
    },
  },
  {
    id: "m-critical-point",
    concept: "optimization",
    topic: "Derivatives",
    name: "Zero derivative always marks a maximum or minimum",
    belief: "If f′(c) = 0, then f has a maximum or minimum at c.",
    starter: "If the derivative is zero at a point, that point must be a maximum or a minimum.",
    whyFails:
      "f′(c) = 0 only says the tangent is flat. The function can keep increasing (or decreasing) through c, which is not an extremum.",
    correct:
      "Zero derivative marks a critical point. To classify it, check whether f′ changes sign (or use the second derivative test).",
    gap: "Necessary condition (f′ = 0) versus sufficient condition (sign change).",
    nextStep: "Use the Derivative Explorer on x³ and find the flat point, then answer the transfer question.",
    labId: "derivative",
    rule: { cues: [
      { id: "deriv", re: DERIV, w: 0.15 }, { id: "zero", re: ZERO, w: 0.15 },
      { id: "ext", re: /\bmax|\bmin|extrem|peak|turning point|stationary|critical point|\btop\b|bottom|vertex|hill|valley/, w: 0.3 },
      { id: "cert", re: /\b(must|always|guarantee\w*|definitely|means|implies|has to|is a|necessarily|automatically|so|then|certainly)\b/, w: 0.2 },
      { id: "pt", re: /\bpoint\b|\bat x\b|\bat c\b|f\s*'\s*\(c\)|critical/, w: 0.1 },
    ], required: ["deriv", "zero", "ext", "cert"], key: "cert", veto: [/not (necessarily|always|guaranteed|a (max|min))|(doesn'?t|does not|don'?t|do not) (have to|mean|imply|guarantee|necessarily)|can be neither|isn'?t (always|necessarily)|\binflection\b|saddle|sign (of|change)|second derivative|only (a )?candidate/] },
    reflect: "A flat tangent tells you where to look. What extra check decides whether it is a max, a min, or neither?",
    plot: () => ({ x: [-2, 2], y: [-4, 4], series: [{ fn: (x) => x ** 3, color: "#17243A", label: "f(x) = x³" }, { fn: () => 0, color: "#4BA8D6", label: "tangent at x = 0" }], points: [{ x: 0, y: 0, color: "#C5F36A", label: "f′(0) = 0" }] }),
    counterexample: () => {
      const f: Fn = (x) => x ** 3;
      return {
        title: "f(x) = x³ at x = 0",
        lines: [
          `f′(0) ≈ ${fmt(deriv(f, 0))}, so the tangent is flat.`,
          `f(−0.1) = ${fmt(f(-0.1))} < f(0) = ${fmt(f(0))} < f(0.1) = ${fmt(f(0.1))}`,
          "The function keeps rising through x = 0: it is neither a maximum nor a minimum.",
        ],
      };
    },
  },
  {
    id: "m-negative-area",
    concept: "integration",
    topic: "Integration",
    name: "Definite integrals are always positive areas",
    belief: "A definite integral can never be zero or negative because area is positive.",
    starter: "A definite integral gives the area, so it can never be negative or zero unless the interval is empty.",
    whyFails:
      "A definite integral is a signed accumulation. Regions where f is below the x-axis contribute negatively and can cancel regions above it.",
    correct: "∫ₐᵇ f(x)dx = (area above the axis) − (area below the axis). Total unsigned area needs ∫|f|.",
    gap: "Signed accumulation versus geometric area.",
    nextStep: "Try sin x over [0, 2π] in the Integration Explorer, then solve the transfer question.",
    labId: "integration",
    rule: { cues: [
      { id: "int", re: /integral|integrat|∫/, w: 0.2 }, { id: "area", re: /\barea\b/, w: 0.2 },
      { id: "neg", re: /\b(never|can'?t|cannot|must be|always|only|no way|not possible|impossible)\b/, w: 0.25 },
      { id: "sign", re: /positive|negative|zero|non-?negative|\b0\b/, w: 0.25 }, { id: "unless", re: /unless|the interval is empty/, w: 0.1 },
    ], required: ["int", "neg", "sign"], key: "neg", veto: [/signed|below the (x[- ]?)?axis|cancel|can be (zero|negative)|net area|not (always |necessarily )?(positive|nonnegative)|(doesn'?t|does not) (have to|need)/] },
    reflect: "Your first idea was that integrals measure positive area. What do they actually add up when a curve dips below the axis?",
    plot: () => ({ x: [0, 6.5], y: [-1.5, 1.5], series: [{ fn: Math.sin, color: "#17243A", label: "f(x) = sin x" }], shade: { fn: Math.sin, a: 0, b: 2 * Math.PI, color: "#80C9EE" } }),
    counterexample: () => {
      const f: Fn = Math.sin;
      const a = 0;
      const b = 2 * Math.PI;
      return {
        title: "∫₀^{2π} sin x dx",
        lines: [
          `Signed integral ≈ ${fmt(simpson(f, a, b))}`,
          `Total unsigned area ≈ ${fmt(totalArea(f, a, b))}`,
          "The area is clearly positive, yet the integral is 0: the bump above the axis cancels the bump below it.",
        ],
      };
    },
  },
  {
    id: "m-limit-undefined",
    concept: "limits",
    topic: "Limits",
    name: "A limit needs the function to be defined at the point",
    belief: "If a function is undefined at a point, the limit there does not exist.",
    starter: "If a function is undefined at a point, then the limit at that point does not exist.",
    whyFails:
      "A limit describes what f(x) approaches for x near a, never what happens at a itself. A hole in the graph can still have a perfectly good limit.",
    correct:
      "lim x→a f(x) depends only on values of f near a (x ≠ a). It exists when both sides approach the same number, whether or not f(a) is defined.",
    gap: "Separating the value of a function at a point from its behavior near that point.",
    nextStep: "Zoom in on the hole in the Limit Explorer, then verify with a transfer question.",
    labId: "limit",
    rule: { cues: [
      { id: "lim", re: /limit/, w: 0.2 },
      { id: "undef", re: /undefined|not defined|isn'?t defined|\bhole\b|no value|missing|0\s*\/\s*0|division by zero|not in the domain/, w: 0.3 },
      { id: "dne", re: /does ?n[o']t exist|doesn'?t exist|no limit|can'?t exist|cannot exist|not exist|nonexistent|\bdne\b|doesn'?t have a limit/, w: 0.35 },
      { id: "causal", re: /\b(so|then|therefore|means|because|implies)\b/, w: 0.15 },
    ], required: ["lim", "undef", "dne"], key: "dne", veto: [/\b(can|may|could|does|do) (still |even )?exist\b|\bexists? even\b|\bstill exists?\b|\bnot (necessarily )?(need|require)|limit exists|has a limit|infinity|blow|asymptote|diverg|oscillat|left and right|from the (left|right)|one-sided|\bjump\b|different (values|limits)|1\s*\/\s*x/] },
    reflect: "You thought a hole in the graph destroys the limit. What does a limit actually look at?",
    plot: () => ({ x: [-1, 3], y: [-2, 5], series: [{ fn: (x) => (x * x - 1) / (x - 1), color: "#17243A", label: "f(x) = (x² − 1)/(x − 1)" }], points: [{ x: 1, y: 2, color: "#fff", hollow: true, label: "hole, limit = 2" }] }),
    counterexample: () => {
      const f: Fn = (x) => (x * x - 1) / (x - 1);
      const h = [0.1, 0.01, 0.001];
      return {
        title: "f(x) = (x² − 1)/(x − 1) near x = 1",
        lines: [
          "f(1) = 0/0, which is undefined.",
          ...h.map((d) => `f(1 − ${d}) = ${fmt(f(1 - d))}   f(1 + ${d}) = ${fmt(f(1 + d))}`),
          "Both sides approach 2, so the limit is 2 even though f(1) is undefined (f(x) = x + 1 for x ≠ 1).",
        ],
      };
    },
  },
  {
    id: "m-continuous-differentiable",
    concept: "continuity",
    topic: "Continuity",
    name: "Continuous functions are always differentiable",
    belief: "If a function is continuous at a point, it must be differentiable there.",
    starter: "If a function is continuous at a point, then it must be differentiable at that point.",
    whyFails:
      "Continuity means no jump. Differentiability also needs a single tangent slope. A sharp corner has no jump, but the slope from the left differs from the slope from the right.",
    correct:
      "Differentiable ⇒ continuous, but not the other way around. At a corner the one-sided slopes disagree, so the derivative does not exist.",
    gap: "The direction of the implication between continuity and differentiability.",
    nextStep: "Select |x| in the Derivative Explorer and look at the corner at x = 0.",
    labId: "derivative",
    rule: { cues: [
      { id: "cont", re: /continu/, w: 0.2 }, { id: "dif", re: /differentiab|derivative|smooth|has a (tangent|slope)/, w: 0.2 },
      { id: "dir", re: /continu[^.]*?\b(then|so|means|implies|must|automatically|always|guarantees?|therefore)\b[^.]*?(differentiab|derivative|smooth|tangent)/, w: 0.5 },
      { id: "cert", re: /\b(must|always|automatic\w*|guarantee\w*|implies)\b/, w: 0.1 },
    ], required: ["cont", "dif", "dir"], key: "dir", veto: [/differentiab[^.]*?\b(then|so|means|implies|must|therefore)\b[^.]*?continu/, /\bnot\b[^.]*differentiab|not necessarily|(doesn'?t|does not) (have to|mean|imply|guarantee)|counterexample|\bcorner\b|\bcusp\b|\bkink\b|\|x\||absolute value/] },
    reflect: "Which implication is true: continuous ⇒ differentiable, or differentiable ⇒ continuous? What does |x| show?",
    plot: () => ({ x: [-3, 3], y: [-1, 4], series: [{ fn: Math.abs, color: "#17243A", label: "f(x) = |x|" }], points: [{ x: 0, y: 0, color: "#FF7868", label: "corner at 0" }] }),
    counterexample: () => {
      const f: Fn = Math.abs;
      const h = 1e-6;
      const left = (f(0) - f(-h)) / h;
      const right = (f(h) - f(0)) / h;
      return {
        title: "f(x) = |x| at x = 0",
        lines: [
          `f(−${h}) = ${fmt(f(-h))}, f(0) = 0, f(${h}) = ${fmt(f(h))}: no jump, so f is continuous at 0.`,
          `Slope from the left ≈ ${fmt(left)}`,
          `Slope from the right ≈ ${fmt(right)}`,
          "The two slopes disagree, so f′(0) does not exist.",
        ],
      };
    },
  },
];

export const CONCEPT_LABELS: Record<ConceptId, string> = {
  functions: "Functions",
  limits: "Limits",
  continuity: "Continuity",
  derivatives: "Derivatives",
  optimization: "Critical points",
  integration: "Integration",
};

export const getMisconception = (id: string) => MISCONCEPTIONS.find((m) => m.id === id);
