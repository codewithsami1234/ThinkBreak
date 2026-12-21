/** Evaluation cases shared by the unit tests and the /evaluation page. Wording was written by the developer, not collected from students. */
export interface EvalCase { text: string; expect: string | null; name: string; kind: "should-detect" | "should-not-flag" }
type Raw = [string, string | null, string];
const Z = "m-zero-derivative", P = "m-product-rule", E = "m-critical-point", A = "m-negative-area", L = "m-limit-undefined", C = "m-continuous-differentiable";
const raw: Raw[] = [
  // ---- BUG 1 (verbatim from browser testing)
  ["If the derivative of a function is zero at a point, that point must be a maximum or minimum.", E, "bug1: stationary point, not zero function"],
  ["If the derivative of a function is zero, the function itself must be zero.", Z, "zero derivative starter"],
  // ---- zero derivative
  ["If f'(x)=0 for all x then f(x) must equal 0.", Z, "Z correct wording variant"],
  ["The slope is zero everywhere so the function has to be zero.", Z, "Z free wording"],
  ["A zero derivative means the function is constant, not necessarily zero.", null, "Z true statement is not flagged"],
  ["The derivative of a constant is zero but the constant need not be zero.", null, "Z true statement 2"],
  // ---- stationary point
  ["When f'(c)=0 the point c has to be a local max or min.", E, "E variant"],
  ["A zero derivative does not necessarily mean a maximum or minimum, x cubed is an example.", null, "E true statement"],
  ["At a maximum the derivative is zero.", null, "E true converse is not flagged"],
  // ---- product rule
  ["The derivative of a product is just the product of the derivatives, so (fg)' = f'g'.", P, "product starter"],
  ["d/dx of f times g is f' times g'.", P, "P variant"],
  ["The product rule says (fg)' = f'g + fg', not f'g'.", null, "P true statement"],
  ["The derivative of a product is not the product of the derivatives.", null, "P true statement 2"],
  // ---- integrals
  ["A definite integral gives the area, so it can never be negative or zero unless the interval is empty.", A, "area starter"],
  ["An integral is always positive since it is an area.", A, "A variant"],
  ["An integral can be negative because area below the axis counts as negative.", null, "A true statement"],
  ["The integral of sin from 0 to 2 pi is zero.", null, "A true value statement"],
  // ---- limits
  ["If a function is undefined at a point, then the limit at that point does not exist.", L, "limit starter"],
  ["The limit at a hole does not exist since the function is undefined there.", L, "L variant"],
  ["A limit can exist even if the function is undefined at that point.", null, "L true statement"],
  ["The limit of 1/x at 0 does not exist because the function is undefined there and blows up.", null, "L legit reason is not flagged"],
  // ---- continuity
  ["If a function is continuous at a point, then it must be differentiable at that point.", C, "continuity starter"],
  ["Continuous functions are always differentiable, so there is always a tangent.", C, "C variant"],
  ["Differentiable functions are continuous, but not every continuous function is differentiable, for example |x|.", null, "C true statement"],
  ["If a function is differentiable at a point then it must be continuous there.", null, "C true converse is not flagged"],
  // ---- unrelated
  ["My favorite food is pizza with extra cheese.", null, "unrelated"],
  ["The derivative of x squared is two x.", null, "correct calculus fact"],
];
export const EVAL_CASES: EvalCase[] = raw.map(([text, expect, name]) => ({ text, expect, name, kind: expect ? "should-detect" : "should-not-flag" }));
