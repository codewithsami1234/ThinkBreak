# ThinkBreak
**Break your understanding. Rebuild it stronger.**

ThinkBreak is an interactive reasoning debugger for calculus. Instead of only grading answers, it asks *why* a student believes something, tests the belief with a computed counterexample, lets them experiment, and checks the fix with a transfer problem.

Learning cycle: REASON → DETECT → CHALLENGE → EXPLORE → REBUILD → VERIFY

## What works
- **Navigation:** a persistent, collapsible left sidebar on desktop and a slide-out drawer on mobile (one navigation component for both). The landing page keeps its own marketing header.
- **Break My Thinking + Misconception X-Ray:** scored diagnosis, honest cue score, a clarifying question when evidence is ambiguous, counterexample with numbers *and* a graph, and a reflection step that rejects restated claims.
- **Six experiments:** Constant Function, Derivative (tangent, one-sided slopes, corners), Integration, Function, Limit and **Product Rule Explorer**. Each has an objective, a guided task, a reflection question and a real completion condition.
- **Proof of Understanding:** concept check + explanation + new transfer problem. Transfer problems alternate between two verified variants. Explanations that repeat the claim or the question are not credited.
- **Understanding Map**, **Progress** (XP history, streak, achievements, before/after) and a live **Evaluation** page that runs the engine against expected cases in the browser.
- 6 supported misconceptions: zero derivative ⇒ zero function; product of derivatives; zero derivative ⇒ extremum; integrals always positive; undefined point ⇒ no limit; continuous ⇒ differentiable.
- Progress is saved in `localStorage`. Every XP source pays once: discovery per misconception, experiment per experiment, one first-try credit and one pass per assessment.

## What it is not
- **No AI/LLM.** Diagnosis is rule-based: weighted wording cues, required cues and veto patterns. The "cue score" is cue coverage, not a probability. It can miss valid phrasings and can be fooled.
- The explanation check is a rubric plus a repeat-detector. It checks that the student reasoned and covered key ideas. It cannot judge every correct explanation.
- Calculus only. Single user, browser-local, no accounts, no server.
- Not validated with real students (see EVALUATION.md).

## Quick start
See SETUP.md (includes Windows CMD).

## Structure
```
src/lib/math.ts            derivative, tangent line, one-sided slopes, Simpson integral, product-rule parts
src/lib/misconceptions.ts  rules (cues / required / veto), explanations, counterexample + graph generators
src/lib/analyze.ts         scoring, ambiguity handling, clarification, explanation classifier
src/lib/assessment.ts      assessments, rubric, rotating transfer problems, answer-key checks
src/lib/progress.ts        XP, streak, badges, concept status, recommendations (pure functions)
src/lib/evalCases.ts       expected-vs-actual detection cases shared by tests and /evaluation
src/components/            AppShell (sidebar/drawer), Providers, Nav pieces, Plot (SVG)
src/app/page.tsx           landing page
src/app/(app)/*            dashboard, break, lab, map, proof, progress, evaluation
tests/                     74 unit tests (detection matrix, maths, assessment, progress rules)
```
