"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Check, Minus, X } from "lucide-react";
import { PageHeader, Ring } from "@/components/Nav";
import { useProgress } from "@/components/Providers";
import { CONCEPT_LABELS, MISCONCEPTIONS } from "@/lib/misconceptions";
import { ASSESSMENTS, checkExplanation, checkMc, checkTransfer, getAssessment, pickTransfer } from "@/lib/assessment";
import { assessStatus } from "@/lib/progress";

interface Outcome { mid: string; name: string; mc: boolean; ex: ReturnType<typeof checkExplanation>; tr: boolean; trWhy: string; score: number; passed: boolean }

export default function ProofPage() {
  const { state, record, ready } = useProgress();
  const [mid, setMid] = useState(MISCONCEPTIONS[0].id);
  const [choice, setChoice] = useState<number | null>(null);
  const [expl, setExpl] = useState("");
  const [num, setNum] = useState("");
  const [err, setErr] = useState("");
  const [out, setOut] = useState<Outcome | null>(null);
  const picked = useRef(false);

  const item = getAssessment(mid)!;
  const m = MISCONCEPTIONS.find((x) => x.id === mid)!;
  const variant = (state.attempts[mid] ?? []).length % 2;
  const tr = pickTransfer(item, variant);

  // Choose the starting misconception once: URL param first, else the one that needs verifying, else the first.
  useEffect(() => {
    if (!ready || picked.current) return;
    picked.current = true;
    const q = new URLSearchParams(window.location.search).get("m");
    if (q && ASSESSMENTS.some((a) => a.misconceptionId === q)) return setMid(q);
    const need = MISCONCEPTIONS.find((x) => ["found", "attempted"].includes(assessStatus(state, x.id)));
    if (need) setMid(need.id);
  }, [ready, state]);

  const pick = (id: string) => { setMid(id); setChoice(null); setExpl(""); setNum(""); setErr(""); setOut(null); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (out) return; // already submitted: prevents double submission
    if (choice === null) return setErr("Choose an answer for question 1.");
    const ex = checkExplanation(item, expl);
    if (ex.tooShort) return setErr(`Question 2 needs a real explanation: at least 12 words (you wrote ${ex.words}).`);
    const t = checkTransfer(item, num, variant);
    if (!t.valid) return setErr("Question 3 needs a number.");
    setErr("");
    const mc = checkMc(item, choice).correct;
    const score = [mc, ex.passed, t.correct].filter(Boolean).length;
    const passed = mc && ex.passed && t.correct;
    setOut({ mid, name: m.name, mc, ex, tr: t.correct, trWhy: t.why, score, passed });
    record({ type: "proof", misconceptionId: mid, score, passed });
  }

  const wc = expl.trim() ? expl.trim().split(/\s+/).length : 0;
  const steps = [{ l: "Concept check", ok: choice !== null }, { l: `Explanation (${Math.min(wc, 12)}/12 words)`, ok: wc >= 12 }, { l: "New problem", ok: num.trim() !== "" }];
  const attempts = state.attempts[mid] ?? [];
  const nextId = MISCONCEPTIONS.find((x) => x.id !== mid && !state.corrected.includes(x.id))?.id;
  const lvl = (ok: boolean, partial = false) => ok ? <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 12 }} className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lime"><Check size={15} /></motion.span> : partial ? <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky/50"><Minus size={15} /></span> : <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-coral/30"><X size={15} /></span>;

  return (
    <main id="main" className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <PageHeader accent="#80C9EE" title="Proof of understanding" intro="Verification needs three things: a correct concept check, an explanation that reasons rather than repeats, and a correct answer on a new problem. A lucky guess is not enough." />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose misconception to verify">
        {MISCONCEPTIONS.map((x) => {
          const st = assessStatus(state, x.id);
          return <button key={x.id} aria-pressed={mid === x.id} onClick={() => pick(x.id)} className={`tab ${mid === x.id ? "bg-navy text-ivory" : "bg-white"}`}>{st === "verified" && <BadgeCheck size={14} />}{x.name}</button>;
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2" data-testid="assessing">
        <span className="chip bg-sky/40">{CONCEPT_LABELS[m.concept]}</span>
        <h2 className="font-display text-xl font-bold">Assessing: {m.name}</h2>
        <span className="chip bg-navy/10">{({ "not-started": "not started", found: "misconception found", attempted: "attempted, not verified", verified: "verified" })[assessStatus(state, mid)]}</span>
      </div>

      <ol className="mt-4 grid grid-cols-3 gap-2 text-xs font-semibold sm:text-sm" aria-label="Assessment progress">
        {steps.map((st, k) => <li key={st.l} className="flex flex-col gap-1.5"><span className={`h-2 rounded-full transition-colors duration-500 ${st.ok ? "bg-lime" : "bg-navy/10"}`} /><span className={st.ok ? "text-navy" : "text-muted"}>{k + 1}. {st.l}{st.ok && <span className="sr-only"> (done)</span>}</span></li>)}
      </ol>

      <form onSubmit={submit} className="card mt-4 space-y-8">
        <fieldset>
          <legend className="font-display text-lg font-bold">1. Concept check</legend>
          <p className="mt-1">{item.mc.prompt}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {item.mc.options.map((o, i) => (
              <label key={o} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border p-3 transition ${choice === i ? "border-navy bg-lime/30" : "border-navy/15 hover:border-navy/40"}`}>
                <input type="radio" name="mc" checked={choice === i} onChange={() => setChoice(i)} disabled={!!out} />{o}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="ex" className="font-display text-lg font-bold">2. Explain your reasoning</label>
          <p className="mt-1">{item.explain.prompt}</p>
          <p className="mt-1 text-sm text-muted">Explain why, don’t just restate. A rule-based rubric checks that you reasoned and covered key ideas. It cannot judge every valid phrasing.</p>
          <textarea id="ex" rows={4} className="field mt-3" value={expl} onChange={(e) => setExpl(e.target.value)} disabled={!!out} />
        </div>
        <div>
          <label htmlFor="tr" className="font-display text-lg font-bold">3. New problem</label>
          <p className="mt-1">{tr.prompt}</p>
          <input id="tr" inputMode="decimal" className="field mt-3 max-w-48" value={num} onChange={(e) => setNum(e.target.value)} disabled={!!out} placeholder="Your answer" />
        </div>
        <p role="alert" className="min-h-5 text-sm font-medium text-coral">{err}</p>
        {!out ? <button className="btn-lime" type="submit">Check my understanding</button> : <button type="button" className="btn-ghost" onClick={() => pick(mid)}>Try again with a new problem</button>}
      </form>

      {out && (
        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className={`card mt-6 border-l-8 ${out.passed ? "border-lime" : "border-coral"}`} aria-live="polite" data-testid="outcome">
          <div className="flex items-center gap-4">
            <Ring value={out.score / 3} size={72} color={out.passed ? "#C5F36A" : "#FF7868"} label={`${out.score} of 3 checks passed`} />
            <div><p className="text-sm text-muted">{out.name}</p><h2 className="text-2xl font-bold">{out.passed ? "Verified by this assessment" : `Not verified yet (${out.score}/3 checks)`}</h2></div>
          </div>
          <p className="mt-2 text-muted">{out.passed ? "You answered the concept check, reasoned in your explanation, and solved a new problem. That is good evidence, not proof of complete understanding." : "Correct answers alone don’t verify understanding. Review the feedback and try again with a fresh problem."}</p>
          <ul className="mt-4 space-y-3">
            <li className="flex gap-3">{lvl(out.mc)}<span><b>Concept check.</b> {checkMc(item, out.mc ? item.mc.answer : -1).why}</span></li>
            <li className="flex gap-3">{lvl(out.ex.passed, out.ex.level === "partial")}
              <span><b>Explanation ({out.ex.metCount}/3 rubric ideas).</b> {out.ex.feedback}
                <span className="mt-1 block text-sm text-muted">{out.ex.results.map((r) => `${r.met ? "✓" : "✗"} ${r.label}`).join("  ·  ")}</span></span></li>
            <li className="flex gap-3">{lvl(out.tr)}<span><b>New problem.</b> {out.trWhy}</span></li>
          </ul>
          {!out.passed && <Link href={`/lab?lab=${m.labId}`} className="btn-navy mt-4">Revisit the experiment</Link>}
          {out.passed && nextId && <button className="btn-lime mt-4" onClick={() => pick(nextId)}>Verify the next misconception<ArrowRight size={18} /></button>}
        </motion.section>
      )}
      {attempts.length > 0 && <p className="mt-4 text-sm text-muted">Attempts on “{m.name}”: {attempts.map((a) => `${a.score}/3`).join(", ")}</p>}
    </main>
  );
}
