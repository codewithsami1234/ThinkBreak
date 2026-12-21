"use client";
import { useMemo } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { PageHeader } from "@/components/Nav";
import { analyze } from "@/lib/analyze";
import { EVAL_CASES } from "@/lib/evalCases";
import { ALT_KEY_CHECKS, ANSWER_KEY_CHECKS, ASSESSMENTS } from "@/lib/assessment";
import { MISCONCEPTIONS } from "@/lib/misconceptions";
import { deriv, oneSided, productParts, simpson, totalArea } from "@/lib/math";

export default function EvaluationPage() {
  const rows = useMemo(() => EVAL_CASES.map((c) => {
    const a = analyze(c.text);
    const got = a.status === "supported" ? a.misconception?.id ?? null : null;
    return { ...c, got, status: a.status, score: a.score, pass: got === c.expect };
  }), []);
  const checks = useMemo(() => {
    const p = productParts((x) => x, (x) => x * x, 1), s = oneSided(Math.abs, 0);
    const list: { name: string; want: number; got: number; tol: number }[] = [
      { name: "d/dx of constant 5 at x = 2", want: 0, got: deriv(() => 5, 2), tol: 1e-6 },
      { name: "(x·x²)′ at 1, numeric", want: 3, got: p.trueD, tol: 1e-4 },
      { name: "f′g + fg′ at 1 for f = x, g = x²", want: 3, got: p.correct, tol: 1e-4 },
      { name: "f′·g′ (incorrect) at 1", want: 2, got: p.wrong, tol: 1e-4 },
      { name: "∫₀^{2π} sin x dx (Simpson)", want: 0, got: simpson(Math.sin, 0, 2 * Math.PI), tol: 1e-6 },
      { name: "total area of sin on [0, 2π]", want: 4, got: totalArea(Math.sin, 0, 2 * Math.PI), tol: 1e-3 },
      { name: "|x| slope from the left at 0", want: -1, got: s.left, tol: 1e-4 },
      { name: "|x| slope from the right at 0", want: 1, got: s.right, tol: 1e-4 },
    ];
    for (const a of ASSESSMENTS) {
      list.push({ name: `Transfer key A: ${a.misconceptionId}`, want: a.transfer.answer, got: ANSWER_KEY_CHECKS[a.misconceptionId](), tol: Math.max(a.transfer.tol, 1e-2) });
      list.push({ name: `Transfer key B: ${a.misconceptionId}`, want: a.transfer.alt.answer, got: ALT_KEY_CHECKS[a.misconceptionId](), tol: Math.max(a.transfer.alt.tol, 1e-2) });
    }
    return list.map((c) => ({ ...c, pass: Math.abs(c.want - c.got) <= c.tol }));
  }, []);
  const ok = rows.filter((r) => r.pass).length, okm = checks.filter((c) => c.pass).length;
  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <PageHeader accent="#C9B9F3" title="How ThinkBreak is evaluated" intro="These checks run live, in your browser, against the same code the app uses. They show what the engine does today. They are not a study with students." />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card"><p className="text-sm text-muted">Detection cases</p><p className="font-display text-3xl font-bold" data-testid="eval-detect">{ok}/{rows.length}</p></div>
        <div className="card"><p className="text-sm text-muted">Maths checks</p><p className="font-display text-3xl font-bold" data-testid="eval-math">{okm}/{checks.length}</p></div>
        <div className="card"><p className="text-sm text-muted">Supported misconceptions</p><p className="font-display text-3xl font-bold">{MISCONCEPTIONS.length}</p></div>
      </div>

      <section className="card mt-6">
        <h2 className="text-2xl font-bold">Detection: expected versus actual</h2>
        <p className="mt-1 text-sm text-muted">“Should detect” means a false belief that must be recognised. “Should not flag” means a true or unrelated statement that must not be diagnosed as a misconception.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className="text-muted"><th className="py-2 pr-3">Result</th><th className="pr-3">Statement</th><th className="pr-3">Expected</th><th>Actual</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.name} className="border-t border-navy/10 align-top">
                <td className="py-2 pr-3">{r.pass ? <CheckCircle2 size={18} aria-label="pass" /> : <XCircle size={18} className="text-coral" aria-label="fail" />}</td>
                <td className="pr-3">{r.text}</td>
                <td className="pr-3">{r.expect ? MISCONCEPTIONS.find((m) => m.id === r.expect)!.name : "not flagged"}</td>
                <td>{r.got ? MISCONCEPTIONS.find((m) => m.id === r.got)!.name + ` (score ${r.score.toFixed(2)})` : r.status === "clarify" ? "asks a clarifying question" : "not flagged"}</td>
              </tr>))}</tbody>
          </table>
        </div>
      </section>

      <section className="card mt-6">
        <h2 className="text-2xl font-bold">Mathematical correctness</h2>
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[520px] text-left text-sm"><thead><tr className="text-muted"><th className="py-2">Result</th><th>Check</th><th>Expected</th><th>Computed</th></tr></thead>
          <tbody>{checks.map((c) => <tr key={c.name} className="border-t border-navy/10"><td className="py-2">{c.pass ? <CheckCircle2 size={18} aria-label="pass" /> : <XCircle size={18} className="text-coral" aria-label="fail" />}</td><td>{c.name}</td><td>{c.want}</td><td>{Number(c.got.toFixed(4))}</td></tr>)}</tbody></table></div>
      </section>

      <section className="card mt-6">
        <h2 className="text-2xl font-bold">What has and has not been validated</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div><h3 className="font-display font-bold">Validated</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm"><li>Counterexample numbers and transfer-problem answers are computed and cross-checked in code.</li><li>The detection cases above run in automated tests, including true statements that must not be flagged.</li><li>XP and mastery rules are unit tested: no repeat XP, no mastery from one correct part.</li></ul></div>
          <div><h3 className="font-display font-bold">Not validated</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm"><li>No study with real students has been run. Test wordings were written by the developer, so real students will phrase things differently.</li><li>Detection is rule-based wording matching, not language understanding. It can miss valid phrasings and can be fooled.</li><li>The explanation rubric checks for reasoning and key ideas. It cannot judge every correct explanation.</li><li>Learning gains are unmeasured. See the evaluation plan in EVALUATION.md.</li></ul></div>
        </div>
      </section>
    </main>
  );
}
