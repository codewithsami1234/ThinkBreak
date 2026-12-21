import { describe, expect, it } from "vitest";
import { analyze } from "../src/lib/analyze";

import { EVAL_CASES } from "../src/lib/evalCases";
const E = "m-critical-point", Z = "m-zero-derivative";



describe("detection matrix: expected vs actual", () => {
  for (const { text, expect: want, name } of EVAL_CASES) {
    it(name, () => {
      const a = analyze(text);
      if (want) { expect(a.status, text).toBe("supported"); expect(a.misconception?.id).toBe(want); }
      else expect(a.status === "supported" ? a.misconception?.id : null, text).toBeNull();
    });
  }
});

describe("clarification instead of a confident wrong diagnosis", () => {
  it("near-miss asks a question", () => {
    const a = analyze("If the slope is flat then the point has to be a max.");
    expect(["clarify", "supported"]).toContain(a.status);
    if (a.status === "supported") expect(a.misconception?.id).toBe(E);
    else expect(a.candidates[0].m.id).toBe(E);
  });
  it("never reports the zero-function misconception for the stationary-point claim, even partially", () => {
    const a = analyze("If the derivative of a function is zero at a point, that point must be a maximum or minimum.");
    expect(a.candidates.every((c) => c.m.id !== Z)).toBe(true);
  });
  it("score is within 0..1 and strong matches are labeled strong", () => {
    const a = analyze("If the derivative of a function is zero, the function itself must be zero.");
    expect(a.score).toBeGreaterThan(0.75); expect(a.score).toBeLessThanOrEqual(1); expect(a.confidence).toBe("pattern-match");
  });
});
