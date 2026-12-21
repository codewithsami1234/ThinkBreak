# Evaluating ThinkBreak

## What exists today (automated, no students involved)
- `/evaluation` in the app runs the real detection engine on expected-versus-actual cases (correct wording, misleading wording, true statements that must not be flagged) and recomputes the key mathematical facts live.
- `tests/` contains 74 unit tests covering the same cases plus assessment answer keys (both transfer variants), XP/mastery rules, progress association, tangent and product-rule maths.
- Test wordings were written by the developer, so they show regression safety, not real-world accuracy.

## What has NOT been done
No study with real students. No learning-gain measurements. No inter-rater study of the rubric.

## Proposed study
1. **Pre/post test** on the six concepts, a week apart, using transfer items not shown in the app.
2. **Comparison group:** answer-only practice vs. ThinkBreak on the same topics.
3. **Detection accuracy:** collect free-text claims; two teachers label misconceptions independently; report precision/recall, the “unsupported” rate and how often the engine asks for clarification.
4. **Rubric validity:** compare the explanation rubric with teacher grading, especially false negatives.
5. **Engagement:** return days, time on experiments, and whether XP tracks learning rather than empty clicking.
6. **Interviews:** did the counterexample change what students believe?
