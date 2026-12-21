import { describe, expect, it } from "vitest";
import { ALT_KEY_CHECKS, ANSWER_KEY_CHECKS, ASSESSMENTS, checkExplanation, checkTransfer, getAssessment, pickTransfer } from "../src/lib/assessment";
import { classifyExplanation } from "../src/lib/analyze";
import { applyEvent, assessStatus, EMPTY, LAB_COUNT, recommendations, XP } from "../src/lib/progress";
import { PRODUCT_FACTORS, deriv, oneSided, productParts, tangentLine } from "../src/lib/math";

const t0 = new Date(2026, 5, 10, 12);
const later = (ms: number) => new Date(t0.getTime() + ms);

describe("BUG 6: tangent slope vs tangent y-value", () => {
  it("x² at x0 = 2.27 has slope 4.54 and the tangent passes through (x0, f(x0))", () => {
    const f = (x: number) => x * x;
    const T = tangentLine(f, 2.27);
    expect(T.m).toBeCloseTo(4.54, 4);
    expect(T.at(2.27)).toBeCloseTo(f(2.27), 8);
    // the y-value of the tangent line elsewhere is NOT the slope: it can legitimately be 3.54-like numbers
    expect(T.at(2.0)).toBeCloseTo(f(2.27) + 4.54 * (2.0 - 2.27), 3);
    expect(T.at(2.0)).not.toBeCloseTo(T.m, 1);
  });
  it("one-sided slopes agree for smooth functions and differ at a corner", () => {
    const sm = oneSided((x) => x ** 3, 0); expect(sm.left).toBeCloseTo(sm.right, 4);
    const ab = oneSided(Math.abs, 0); expect(ab.left).toBeCloseTo(-1, 4); expect(ab.right).toBeCloseTo(1, 4);
  });
});

describe("BUG 2: product rule explorer maths", () => {
  const x = PRODUCT_FACTORS.find((p) => p.id === "x")!.f, x2 = PRODUCT_FACTORS.find((p) => p.id === "x2")!.f;
  it("matches the worked counterexample: true 3, wrong 2 at x = 1", () => {
    const P = productParts(x, x2, 1);
    expect(P.trueD).toBeCloseTo(3, 4); expect(P.correct).toBeCloseTo(3, 4); expect(P.wrong).toBeCloseTo(2, 4);
    expect(P.term1).toBeCloseTo(1, 4); expect(P.term2).toBeCloseTo(2, 4);
  });
  it("the correct formula equals the numeric derivative for every factor pair and several points", () => {
    for (const a of PRODUCT_FACTORS) for (const b of PRODUCT_FACTORS) for (const px of [-1.7, -0.4, 0.3, 1.1, 1.9]) {
      const P = productParts(a.f, b.f, px);
      expect(Math.abs(P.correct - P.trueD)).toBeLessThan(1e-4 * Math.max(1, Math.abs(P.trueD)));
    }
  });
  it("the incorrect formula differs from the truth for most pairs (so the experiment can be completed)", () => {
    let differing = 0;
    for (const a of PRODUCT_FACTORS) for (const b of PRODUCT_FACTORS) if (Math.abs(productParts(a.f, b.f, 1.3).wrong - productParts(a.f, b.f, 1.3).trueD) > 0.1) differing++;
    expect(differing).toBeGreaterThan(15);
  });
});

describe("BUG 3: explanations that repeat the claim are not credited", () => {
  const item = getAssessment("m-zero-derivative")!;
  it("repeating the false claim fails", () => {
    for (const t of ["If the derivative of a function is zero, the function itself must be zero.", "the derivative is zero so the function must be zero, that is what I think always"]) {
      const r = checkExplanation(item, t); expect(r.passed).toBe(false); expect(r.level).toBe("repeats");
    }
  });
  it("repeating the question fails", () => {
    expect(checkExplanation(item, "In your own words, explain why the car's velocity is 0 even though its position is not 0.").passed).toBe(false);
  });
  it("keyword stuffing without reasoning fails", () => {
    expect(checkExplanation(item, "constant rate slope derivative velocity zero value position not same still unchanged parked").passed).toBe(false);
  });
  it("a real reasoned explanation passes", () => {
    expect(checkExplanation(item, "The position does not change at all, so the rate of change is zero even though the position value is 40.").passed).toBe(true);
  });
  it("classifier distinguishes claim-only from reasoned", () => {
    expect(classifyExplanation("short text", []).kind).toBe("too-short");
    expect(classifyExplanation("The graph of a constant function is a flat horizontal line at some height", ["unrelated claim"]).kind).toBe("claim-without-reason");
  });
});

describe("assessment: transfer variants are verified and rotate", () => {
  it("both transfer answers match independent computation for every misconception", () => {
    for (const a of ASSESSMENTS) {
      expect(ANSWER_KEY_CHECKS[a.misconceptionId]()).toBeCloseTo(a.transfer.answer, 2);
      expect(ALT_KEY_CHECKS[a.misconceptionId]()).toBeCloseTo(a.transfer.alt.answer, 2);
      expect(pickTransfer(a, 0)).toBe(a.transfer); expect(pickTransfer(a, 1)).toBe(a.transfer.alt);
    }
  });
  it("answering variant A's key on variant B is wrong", () => {
    for (const a of ASSESSMENTS) if (a.transfer.answer !== a.transfer.alt.answer) expect((checkTransfer(a, String(a.transfer.answer), 1) as { correct: boolean }).correct).toBe(false);
  });
});

describe("BUGS 4 & 5: progress association, XP and experiment completion", () => {
  it("a limits assessment never touches the zero-derivative record", () => {
    let s = applyEvent(EMPTY, { type: "discover", misconceptionId: "m-zero-derivative" }, t0).state;
    const r = applyEvent(s, { type: "proof", misconceptionId: "m-limit-undefined", score: 3, passed: true }, later(5000));
    expect(r.state.corrected).toEqual(["m-limit-undefined"]);
    expect(r.state.attempts["m-zero-derivative"]).toBeUndefined();
    expect(r.state.sessions[0].ref).toBe("m-limit-undefined");
    expect(r.state.sessions[0].title).toContain("limit");
    expect(assessStatus(r.state, "m-zero-derivative")).toBe("found");
    expect(assessStatus(r.state, "m-limit-undefined")).toBe("verified");
  });
  it("XP: each source pays once, repeats pay zero", () => {
    let s = EMPTY; let total = 0;
    const run = (ev: Parameters<typeof applyEvent>[1], at: number) => { const r = applyEvent(s, ev, later(at)); s = r.state; total += r.xpGained; return r.xpGained; };
    expect(run({ type: "discover", misconceptionId: "m-product-rule" }, 0)).toBe(XP.discover);
    expect(run({ type: "discover", misconceptionId: "m-product-rule" }, 3000)).toBe(0);
    expect(run({ type: "lab", labId: "product" }, 6000)).toBe(XP.lab);
    expect(run({ type: "lab", labId: "product" }, 9000)).toBe(0);
    expect(run({ type: "proof", misconceptionId: "m-product-rule", score: 2, passed: false }, 12000)).toBe(XP.proofTry);
    expect(run({ type: "proof", misconceptionId: "m-product-rule", score: 1, passed: false }, 15000)).toBe(0);
    expect(run({ type: "proof", misconceptionId: "m-product-rule", score: 3, passed: true }, 18000)).toBe(XP.proofPass);
    expect(run({ type: "proof", misconceptionId: "m-product-rule", score: 3, passed: true }, 21000)).toBe(0);
    expect(s.xp).toBe(total);
    expect(total).toBe(XP.discover + XP.lab + XP.proofTry + XP.proofPass);
  });
  it("an identical proof submission within 1.5 s is ignored", () => {
    const a = applyEvent(EMPTY, { type: "proof", misconceptionId: "m-zero-derivative", score: 3, passed: true }, t0);
    const b = applyEvent(a.state, { type: "proof", misconceptionId: "m-zero-derivative", score: 3, passed: true }, later(300));
    expect(b.state.attempts["m-zero-derivative"]).toHaveLength(1); expect(b.xpGained).toBe(0); expect(b.state.xp).toBe(XP.proofTry === 5 ? XP.proofPass : a.state.xp);
  });
  it("lab completion records the exact experiment id and updates the count", () => {
    const r = applyEvent(EMPTY, { type: "lab", labId: "derivative" }, t0);
    expect(r.state.labs).toEqual(["derivative"]); expect(r.state.sessions[0].ref).toBe("derivative");
    expect(r.state.labs.length / LAB_COUNT).toBeCloseTo(1 / 6, 5);
  });
  it("failed assessment does not verify and recommends a retry", () => {
    const r = applyEvent(EMPTY, { type: "proof", misconceptionId: "m-critical-point", score: 2, passed: false }, t0);
    expect(r.state.corrected).toHaveLength(0);
    expect(recommendations(r.state)[0].href).toBe("/proof?m=m-critical-point");
  });
  it("existing v1-shaped saved progress still works (no reset)", () => {
    const old = { ...EMPTY, xp: 70, discovered: ["m-zero-derivative"], labs: ["constant"], sessions: [{ id: "x", ts: 1, kind: "lab" as const, title: "Lab: constant", detail: "Completed", xp: 15 }] };
    const r = applyEvent(old, { type: "lab", labId: "derivative" }, t0);
    expect(r.state.xp).toBe(70 + XP.lab); expect(r.state.sessions).toHaveLength(2); expect(r.state.discovered).toEqual(["m-zero-derivative"]);
  });
});

describe("counterexample lines are computed correctly", () => {
  it("x³ is not an extremum at 0", () => {
    const f = (x: number) => x ** 3; expect(f(-0.1) < f(0) && f(0) < f(0.1)).toBe(true); expect(deriv(f, 0)).toBeCloseTo(0, 6);
  });
});
