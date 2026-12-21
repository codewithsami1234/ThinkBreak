import { describe, expect, it } from "vitest";
import { analyze } from "../src/lib/analyze";
import { MISCONCEPTIONS } from "../src/lib/misconceptions";
import { ANSWER_KEY_CHECKS, ASSESSMENTS, checkExplanation, checkMc, checkTransfer } from "../src/lib/assessment";
import { applyEvent, EMPTY, dayKey } from "../src/lib/progress";
import { deriv, simpson, totalArea } from "../src/lib/math";

describe("math", () => {
  it("derivative of a constant is 0", () => { for (const c of [1, 5, 20]) expect(deriv(() => c, 2)).toBeCloseTo(0, 8); });
  it("derivative of x^2 at 3 is 6", () => expect(deriv((x) => x * x, 3)).toBeCloseTo(6, 5));
  it("simpson: integral of sin over [0,2π] is 0, area is 4", () => {
    expect(simpson(Math.sin, 0, 2 * Math.PI)).toBeCloseTo(0, 6);
    expect(totalArea(Math.sin, 0, 2 * Math.PI)).toBeCloseTo(4, 3);
  });
});

describe("each misconception rule detects its starter and has a valid counterexample", () => {
  for (const m of MISCONCEPTIONS) {
    it(m.id, () => {
      const a = analyze(m.starter);
      expect(a.status).toBe("supported");
      expect(a.misconception?.id).toBe(m.id);
      expect(m.counterexample().lines.length).toBeGreaterThan(1);
    });
  }
  it("counterexample numbers are correct", () => {
    expect(MISCONCEPTIONS.find((m) => m.id === "m-product-rule")!.counterexample().lines.join(" ")).toContain("≈ 3 ");
    expect(MISCONCEPTIONS.find((m) => m.id === "m-negative-area")!.counterexample().lines[0]).toContain("≈ 0");
    expect(MISCONCEPTIONS.find((m) => m.id === "m-critical-point")!.counterexample().lines[0]).toContain("≈ 0");
  });
});

describe("new rules: verified counterexamples and guards", () => {
  it("limit counterexample: both sides approach 2", () => {
    const f = (x: number) => (x * x - 1) / (x - 1);
    expect(f(1 - 1e-6)).toBeCloseTo(2, 4);
    expect(f(1 + 1e-6)).toBeCloseTo(2, 4);
    expect(Number.isNaN(f(1))).toBe(true);
  });
  it("corner counterexample: one-sided slopes are -1 and +1", () => {
    const lines = MISCONCEPTIONS.find((m) => m.id === "m-continuous-differentiable")!.counterexample().lines.join(" ");
    expect(lines).toContain("≈ -1");
    expect(lines).toContain("≈ 1");
  });
  it("does not flag the TRUE converse (differentiable implies continuous)", () => {
    expect(analyze("If a function is differentiable at a point then it must be continuous there.").misconception?.id).not.toBe("m-continuous-differentiable");
  });
  it("does not flag a correct statement about limits", () => {
    expect(analyze("A limit can exist even when the function is undefined at that point because it only looks at nearby values.").misconception).toBeUndefined();
  });
});

describe("analysis honesty", () => {
  it("rejects too-short input", () => expect(analyze("zero").status).toBe("invalid"));
  it("does not match unrelated or correct statements", () => {
    expect(analyze("The derivative of x squared is two x.").status).toBe("unsupported");
    expect(analyze("My favorite food is pizza with extra cheese").status).toBe("unsupported");
    expect(analyze("A constant function has derivative zero but it is not necessarily zero itself.").misconception).toBeUndefined();
  });
  it("detects free wording", () => {
    expect(analyze("When f prime is 0 the slope is zero so the function is zero too").misconception?.id).toBe("m-zero-derivative");
  });
});

describe("assessment answer keys are numerically verified", () => {
  it("transfer answers match independent computation", () => {
    for (const a of ASSESSMENTS) expect(ANSWER_KEY_CHECKS[a.misconceptionId]()).toBeCloseTo(a.transfer.answer, 3);
  });
  it("mc: only the keyed option is right", () => {
    for (const a of ASSESSMENTS) a.mc.options.forEach((_, i) => expect(checkMc(a, i).correct).toBe(i === a.mc.answer));
  });
  it("transfer rejects wrong and non-numeric input", () => {
    const a = ASSESSMENTS[0];
    expect(checkTransfer(a, "abc").valid).toBe(false);
    expect(checkTransfer(a, "0").valid && (checkTransfer(a, "0") as { correct: boolean }).correct).toBe(false);
    expect((checkTransfer(a, "11") as { correct: boolean }).correct).toBe(true);
  });
  it("short or empty explanations never pass", () => expect(checkExplanation(ASSESSMENTS[0], "it is zero").passed).toBe(false));
  it("a good explanation passes", () => expect(checkExplanation(ASSESSMENTS[0], "The position does not change so the rate of change is zero, but the position value itself is still 40.").passed).toBe(true));
});

describe("progress rules", () => {
  const now = new Date(2026, 5, 10, 12);
  it("XP only for first discovery", () => {
    const r1 = applyEvent(EMPTY, { type: "discover", misconceptionId: "m-zero-derivative" }, now);
    expect(r1.xpGained).toBe(10);
    expect(r1.newBadges).toContain("first-break");
    expect(applyEvent(r1.state, { type: "discover", misconceptionId: "m-zero-derivative" }, now).xpGained).toBe(0);
  });
  it("failed proof never marks corrected; passed does", () => {
    const f = applyEvent(EMPTY, { type: "proof", misconceptionId: "m-zero-derivative", score: 2, passed: false }, now);
    expect(f.state.corrected).toHaveLength(0);
    const p = applyEvent(f.state, { type: "proof", misconceptionId: "m-zero-derivative", score: 3, passed: true }, now);
    expect(p.state.corrected).toContain("m-zero-derivative");
    expect(p.newBadges).toContain("rebuilt");
  });
  it("streak increments on consecutive days and resets after a gap", () => {
    let s = applyEvent(EMPTY, { type: "lab", labId: "constant" }, now).state;
    const d2 = new Date(now); d2.setDate(d2.getDate() + 1);
    s = applyEvent(s, { type: "lab", labId: "derivative" }, d2).state;
    expect(s.streak).toBe(2);
    const d5 = new Date(now); d5.setDate(d5.getDate() + 5);
    s = applyEvent(s, { type: "lab", labId: "function" }, d5).state;
    expect(s.streak).toBe(1);
    expect(s.lastDay).toBe(dayKey(d5));
  });
});
