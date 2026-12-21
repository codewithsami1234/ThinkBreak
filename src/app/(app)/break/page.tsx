"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Beaker, HelpCircle, Lightbulb, MessageSquareQuote, Search, ShieldQuestion } from "lucide-react";
import { PageHeader } from "@/components/Nav";
import { Plot } from "@/components/Plot";
import { useProgress } from "@/components/Providers";
import { analyze, classifyExplanation, confirmed, CONFIDENCE_HELP, type Analysis, type ExplanationKind } from "@/lib/analyze";
import { MISCONCEPTIONS, CONCEPT_LABELS, type Misconception } from "@/lib/misconceptions";
import { LAB_TITLES } from "@/lib/progress";

function Highlighted({ text, marks }: { text: string; marks: string[] }) {
  if (!marks.length) return <>{text}</>;
  const re = new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return <>{text.split(re).map((p, i) => (marks.some((m) => m.toLowerCase() === p.toLowerCase()) ? <mark key={i} className="rounded bg-coral/40 px-1">{p}</mark> : <span key={i}>{p}</span>))}</>;
}

const WHY_FEEDBACK: Record<ExplanationKind, string> = {
  "too-short": "Say a bit more: a sentence or two about what changed in your thinking.",
  "repeats-text": "That repeats the original claim. Try describing what the counterexample showed you instead.",
  "restates-misconception": "That still states the false belief. What does the counterexample show is wrong with it?",
  "claim-without-reason": "You made a statement but gave no reason. Use “because”, “so” or “which means”.",
  reasoned: "Good. You connected a reason to the idea. This check only confirms that you explained rather than repeated. The Proof page tests whether the idea really holds.",
};

export default function BreakPage() {
  const { record } = useProgress();
  const [topic, setTopic] = useState("Derivatives");
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [result, setResult] = useState<Analysis | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [error, setError] = useState("");
  const [why, setWhy] = useState("");
  const [whyKind, setWhyKind] = useState<ExplanationKind | null>(null);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("m");
    const m = MISCONCEPTIONS.find((x) => x.id === id);
    if (m) { setTopic(m.topic); setText(m.starter); }
  }, []);

  const topics = Array.from(new Set(MISCONCEPTIONS.map((m) => m.topic)));
  const examples = MISCONCEPTIONS.filter((m) => m.topic === topic);

  function reset() { setWhy(""); setWhyKind(null); setDismissed(false); }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const a = analyze(text);
    reset();
    if (a.status === "invalid") { setError(a.message); setResult(null); return; }
    setError(""); setSubmitted(text); setResult(a);
    if (a.status === "supported" && a.misconception) record({ type: "discover", misconceptionId: a.misconception.id });
  }
  function choose(m: Misconception) {
    const a = confirmed(m);
    setResult({ ...a, highlights: [] }); setDismissed(false);
    record({ type: "discover", misconceptionId: m.id });
  }
  function checkWhy() {
    const m = result?.misconception;
    if (!m) return;
    setWhyKind(classifyExplanation(why, [m.belief, submitted], 8).kind);
  }

  const m = result?.status === "supported" ? result.misconception : undefined;
  return (
    <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <PageHeader accent="#FF7868" title="Say what you believe. We’ll try to break it." intro={`Write one claim about a calculus idea, ideally with the reason you believe it. ThinkBreak checks it against ${MISCONCEPTIONS.length} known misconceptions. It matches wording and asks when unsure. It does not read minds.`} />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <form onSubmit={submit} className="card space-y-5" aria-label="Submit your reasoning">
          <fieldset>
            <legend className="mb-2 font-display font-semibold">Topic</legend>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => <button type="button" key={t} onClick={() => setTopic(t)} aria-pressed={topic === t} className={`tab ${topic === t ? "bg-navy text-ivory" : "bg-white"}`}>{t}</button>)}
            </div>
          </fieldset>
          <div>
            <p className="mb-2 font-display font-semibold">Start from an example</p>
            <div className="space-y-2">
              {examples.map((x) => <button type="button" key={x.id} onClick={() => { setText(x.starter); setError(""); }} className={`block min-h-11 w-full rounded-2xl border p-3 text-left text-sm transition hover:border-navy/40 hover:bg-lime/20 ${text === x.starter ? "border-navy bg-lime/30" : "border-navy/10"}`}>{x.starter}</button>)}
            </div>
          </div>
          <div>
            <label htmlFor="claim" className="mb-2 block font-display font-semibold">Your claim, and why you believe it</label>
            <textarea id="claim" rows={4} value={text} onChange={(e) => setText(e.target.value)} className="field" placeholder="Example: If the derivative is zero, the function must be zero, because there is no slope." aria-describedby="claim-err" />
            <p className="mt-1 text-right text-xs text-muted">{text.trim() ? text.trim().split(/\s+/).length : 0} words</p>
            <p id="claim-err" role="alert" className="min-h-5 text-sm font-medium text-coral">{error}</p>
          </div>
          <button className="btn-lime" type="submit"><Search size={18} />Analyze my reasoning</button>
        </form>

        <section aria-live="polite" className="space-y-4">
          {!result && (
            <div className="card-dark flex min-h-64 flex-col justify-center gap-3">
              <ShieldQuestion size={32} className="text-lime" />
              <h2 className="text-2xl font-bold">The X-Ray appears here.</h2>
              <p className="text-ivory/70">Pick an example or write your own claim, then analyze it. You’ll see the assumption, why it fails, a counterexample, and what to do next.</p>
            </div>
          )}

          {result?.status === "unsupported" && (
            <div className="card border-2 border-sky"><AlertTriangle /><h2 className="mt-2 text-2xl font-bold">Not a supported example</h2><p className="mt-2 text-muted">{result.message}</p><p className="mt-3 rounded-2xl bg-navy/5 p-3 text-sm">{CONFIDENCE_HELP.unsupported}</p></div>
          )}

          {result?.status === "clarify" && !dismissed && (
            <div className="card border-2 border-lavender">
              <HelpCircle className="text-navy" />
              <h2 className="mt-2 text-2xl font-bold">I want to check before I diagnose</h2>
              <p className="mt-2 text-muted">{result.message}</p>
              <p className="mt-3 font-semibold">{result.question}</p>
              <div className="mt-3 space-y-2">
                {result.candidates.map((c) => (
                  <button key={c.m.id} onClick={() => choose(c.m)} className="block min-h-11 w-full rounded-2xl border border-navy/15 p-3 text-left text-sm transition hover:border-navy hover:bg-lime/20">
                    <span className="font-semibold">“{c.m.belief}”</span><span className="mt-0.5 block text-xs text-muted">Cue score {c.score.toFixed(2)}. This is cue coverage, not a probability.</span>
                  </button>
                ))}
                <button onClick={() => setDismissed(true)} className="block min-h-11 w-full rounded-2xl border border-dashed border-navy/25 p-3 text-left text-sm">None of these. I mean something else.</button>
              </div>
            </div>
          )}
          {result?.status === "clarify" && dismissed && (
            <div className="card border-2 border-sky"><h2 className="text-2xl font-bold">Thanks. No diagnosis made.</h2><p className="mt-2 text-muted">Try rewriting your claim as one sentence, stating what you think is always true, and why.</p></div>
          )}

          {m && result && (
            <div className="space-y-4" key={submitted + m.id}>
              <div className="card-dark">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip bg-lime text-navy">Misconception X-Ray</span>
                  <span className={`chip ${result.confidence === "pattern-match" ? "bg-sky text-navy" : "bg-lavender text-navy"}`}>{result.confidence === "pattern-match" ? "Strong cue match" : result.score ? "Moderate cue match" : "Confirmed by you"}</span>
                  {result.score > 0 && <span className="chip bg-ivory/15 text-ivory">cue score {result.score.toFixed(2)}</span>}
                </div>
                <p className="mt-4 text-sm text-ivory/60">Your statement</p>
                <blockquote className="mt-1 font-display text-lg leading-snug sm:text-xl"><Highlighted text={submitted} marks={result.highlights} /></blockquote>
                <p className="mt-3 text-xs text-ivory/60">{CONFIDENCE_HELP[result.confidence]}</p>
                {!result.reasoned && result.score > 0 && <p className="mt-2 rounded-xl bg-ivory/10 p-2 text-xs text-ivory/80">You stated a claim without a reason. Adding “because …” helps you see your own thinking. The reflection below asks for it.</p>}
              </div>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card border-l-8 border-coral">
                <h2 className="font-display text-lg font-bold">Detected misconception</h2>
                <p className="mt-1 text-xl">{m.name}</p>
                <h3 className="mt-4 font-semibold">Why the assumption fails</h3>
                <p className="text-muted">{m.whyFails}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card border-l-8 border-lime"><h3 className="font-semibold">Correct idea</h3><p className="text-muted">{m.correct}</p></motion.div>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="card bg-lavender/40">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Lightbulb size={18} />Counterexample: {m.counterexample().title}</h3>
                <ul className="mt-2 space-y-1.5 overflow-x-auto font-mono text-[13px] leading-snug sm:text-sm">{m.counterexample().lines.map((l) => <li key={l}>{l}</li>)}</ul>
                <div className="mt-4"><Plot title={`Counterexample graph: ${m.counterexample().title}`} {...m.plot()} height={230} /></div>
              </motion.div>
              <div className="card">
                <h3 className="flex items-center gap-2 font-semibold"><MessageSquareQuote size={18} />Reflect: what changed in your thinking?</h3>
                <p className="mt-1 text-muted">{m.reflect}</p>
                <label htmlFor="why" className="sr-only">Your reflection</label>
                <textarea id="why" rows={3} value={why} onChange={(e) => { setWhy(e.target.value); setWhyKind(null); }} className="field mt-3" placeholder="In your own words…" />
                <button className="btn-ghost mt-2" onClick={checkWhy} disabled={!why.trim()}>Check my reflection</button>
                {whyKind && <p role="status" className={`mt-3 rounded-2xl p-3 text-sm ${whyKind === "reasoned" ? "bg-lime/30" : "bg-coral/15"}`}>{WHY_FEEDBACK[whyKind]}</p>}
              </div>
              <div className="card">
                <h3 className="font-semibold">Knowledge gap</h3>
                <p className="text-muted">{m.gap} <span className="chip ml-1 bg-sky/40">{CONCEPT_LABELS[m.concept]}</span></p>
                <h3 className="mt-4 font-semibold">Recommended next step</h3>
                <p className="text-muted">{m.nextStep}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link className="btn-navy" href={`/lab?lab=${m.labId}`}><Beaker size={18} />Open the {LAB_TITLES[m.labId] ?? "experiment"}</Link>
                  <Link className="btn-ghost" href={`/proof?m=${m.id}`}>Skip to the assessment<ArrowRight size={18} /></Link>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
