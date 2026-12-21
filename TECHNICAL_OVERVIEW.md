# Technical overview
**Stack:** Next.js 14 (App Router), TypeScript, Tailwind 3, Framer Motion, lucide-react. Plots are hand-written SVG (Recharts was not needed).

**Reasoning engine** (`analyze.ts`, `misconceptions.ts`): each misconception has weighted `cues`, a list of `required` cue ids, a `key` cue (the false claim itself) and `veto` patterns that catch true statements sharing vocabulary. Matching happens on the normalized text; for the zero-derivative rule the conclusion cue is matched on a *residual* with the phrase "derivative of f is zero" removed, so "the derivative of a function is zero" can no longer be mistaken for "the function is zero". Score = sum of matched cue weights (cue coverage, not a probability). If one rule leads, it is reported. If two are within 0.12, or the best is weak (<0.55), or only a near miss exists (one required cue missing but the key cue present), the engine asks a clarifying question instead of guessing. Nothing matches → `unsupported`.

**Explanations** (`classifyExplanation`): too short / repeats text (token overlap ≥ 0.7 with the claim or prompt) / restates the misconception (the explanation itself triggers a rule) / claim without a reason / reasoned. Only `reasoned` text with at least 2 of 3 rubric ideas passes.

**Counterexamples** are functions that compute values with `math.ts` at render time (f′ of f(x)=5 at several x; Simpson's rule for ∫ sin over [0, 2π]), not hard-coded strings.

**Math:** `deriv` is a central difference (h = 1e-5). `simpson` is composite Simpson (n = 2000). The Lab shows numeric and exact derivatives side by side.

**Assessment:** each item has a concept check, a rubric-scored explanation (≥12 words and ≥2 of 3 rubric ideas), and a numeric transfer problem. Answer keys are cross-checked numerically in tests.

**Progress** (`progress.ts`): pure `applyEvent(state, event, now)`; `Providers` stores state in `localStorage["thinkbreak:v1"]`.

**Adding an LLM later:** add an `analyze(text): Promise<Analysis>`-shaped provider called before the rule engine, keeping rules as fallback. No provider is integrated today.
