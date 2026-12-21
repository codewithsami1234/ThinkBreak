"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plot } from "@/components/Plot";
import { ArrowRight, Beaker, Map, ShieldCheck, Target } from "lucide-react";
import { Logo, Ring } from "@/components/Nav";
import { MISCONCEPTIONS } from "@/lib/misconceptions";

const CYCLE = [
  { k: "Reason", c: "#C5F36A", t: "You state what you believe, in your own words." },
  { k: "Detect", c: "#80C9EE", t: "ThinkBreak checks the claim against known misconception rules." },
  { k: "Challenge", c: "#FF7868", t: "A computed counterexample shows where the belief breaks." },
  { k: "Explore", c: "#C9B9F3", t: "Sliders and live graphs let you test the idea yourself." },
  { k: "Rebuild", c: "#C5F36A", t: "A plain-language explanation replaces the faulty assumption." },
  { k: "Verify", c: "#80C9EE", t: "A new problem checks whether the fix really transfers." },
];

function HeroDebugger() {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [c, setC] = useState(5);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setStage((v) => (v + 1) % CYCLE.length), 2600);
    return () => clearInterval(t);
  }, [reduce]);
  useEffect(() => { if (!reduce) setC([5, 20, 1][Math.floor(stage / 2) % 3]); }, [stage, reduce]);
  return (
    <div className="rounded-[28px] bg-ivory p-4 text-navy shadow-[0_30px_80px_-30px_rgba(0,0,0,.7)] ring-1 ring-white/10 sm:p-5">
      <p className="text-xs font-semibold text-muted">A student claims</p>
      <p className="mt-1 font-display text-lg leading-snug sm:text-xl">“If the derivative is zero, the function must be zero.”</p>
      <div className="mt-4"><Plot title="Constant function and its derivative" x={[-4, 4]} y={[-5, 25]} height={190} series={[{ fn: () => c, color: "#17243A", label: `f(x) = ${c}` }, { fn: () => 0, color: "#FF7868", label: "f′(x) = 0", dashed: true }]} /></div>
      <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Learning cycle preview">
        {CYCLE.map((n, k) => (
          <button key={n.k} role="tab" aria-selected={stage === k} onClick={() => setStage(k)} className="rounded-full px-3 py-1.5 text-xs font-bold text-navy ring-1 ring-navy/10 transition" style={{ background: stage === k ? n.c : "transparent", transform: stage === k ? "translateY(-2px)" : undefined }}>{n.k}</button>
        ))}
      </div>
      <AnimatePresence mode="wait"><motion.p key={stage} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-3 min-h-10 text-sm text-navy/75" aria-live="off">{CYCLE[stage].t}</motion.p></AnimatePresence>
    </div>
  );
}

export default function Landing() {
  const [i, setI] = useState(0);
  const ex = MISCONCEPTIONS[0];
  const cx = ex.counterexample();
  return (
    <div>
      <header className="dark-surface bg-navy text-ivory">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Logo dark />
          <nav className="flex items-center gap-5 text-sm font-medium" aria-label="Landing">
            <a href="#how" className="hidden hover:text-lime sm:block">How it works</a>
            <a href="#example" className="hidden hover:text-lime sm:block">Example</a>
            <Link href="/dashboard" className="btn-lime !py-2">Open dashboard</Link>
          </nav>
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-8 sm:pb-24 sm:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div>
            <h1 className="text-[2.6rem] font-bold leading-[1.02] sm:text-6xl md:text-7xl">Your answers aren’t the whole story.</h1>
            <p className="mt-6 max-w-xl text-lg text-ivory/75">Discover what you understand, challenge what you assume, and rebuild your thinking.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/break" className="btn-lime">Start breaking my thinking<ArrowRight size={18} /></Link>
              <a href="#how" className="btn border border-ivory/30 hover:bg-ivory/10">Explore how it works</a>
            </div>
            <p className="mt-6 max-w-lg text-sm text-ivory/50">Mathematics (calculus) only. {MISCONCEPTIONS.length} supported misconceptions, matched by rules. No AI model is used.</p>
          </div>
          <div className="mx-auto w-full max-w-md lg:max-w-none"><HeroDebugger /></div>
        </div>
      </header>

      <main id="main">
        <section id="how" className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <h2 className="max-w-2xl text-3xl sm:text-4xl font-bold md:text-5xl">A six-step loop, from belief to evidence.</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
            <div role="tablist" aria-label="Learning cycle" className="flex gap-2 overflow-x-auto lg:flex-col">
              {CYCLE.map((n, k) => (
                <button key={n.k} role="tab" aria-selected={i === k} onClick={() => setI(k)} className={`flex min-h-11 items-center gap-3 whitespace-nowrap rounded-2xl px-4 py-3 text-left font-display font-semibold ring-1 ring-navy/5 transition ${i === k ? "bg-navy text-ivory shadow-lg" : "bg-white hover:bg-white/60"}`}>
                  <i className="h-3 w-3 rounded-full" style={{ background: n.c }} />{n.k}
                </button>
              ))}
            </div>
            <motion.div key={i} initial={{ opacity: 0.4, x: 12 }} animate={{ opacity: 1, x: 0 }} className="card flex min-h-40 flex-col justify-center" role="tabpanel" style={{ background: `linear-gradient(135deg, ${CYCLE[i].c}88, #fff 70%)` }}>
              <h3 className="text-3xl font-bold">{CYCLE[i].k}</h3>
              <p className="mt-2 max-w-xl text-lg">{CYCLE[i].t}</p>
            </motion.div>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[[ShieldCheck, "Misconception X-Ray", "Your claim, the assumption behind it, and why it fails."], [Beaker, "Counterexample lab", "Four live experiments with real derivative and integral calculations."], [Map, "Understanding map", "A concept graph colored only by evidence you produced."]].map(([I, t, d]) => { const Icon = I as typeof Map; return <div key={t as string} className="card"><Icon className="mb-3" /><h3 className="text-xl font-bold">{t as string}</h3><p className="mt-1 text-muted">{d as string}</p></div>; })}
          </div>
        </section>

        <section id="example" className="bg-gradient-to-b from-lavender/50 to-sky/25 py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold sm:text-5xl">Try the classic one.</h2>
              <p className="mt-4 text-lg">A student writes:</p>
              <blockquote className="mt-2 rounded-3xl bg-white p-6 font-display text-2xl">“{ex.belief}”</blockquote>
            </div>
            <div className="card">
              <p className="text-sm text-muted">Counterexample (computed live): <b className="font-mono">{cx.title}</b></p>
              <ul className="mt-3 space-y-1 font-mono text-sm">{cx.lines.map((l) => <li key={l}>{l}</li>)}</ul>
              <p className="mt-4 text-muted">{ex.correct}</p>
              <Link href={`/break?m=${ex.id}`} className="btn-navy mt-4">Analyze this claim<ArrowRight size={18} /></Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <div className="card grid items-center gap-8 md:grid-cols-[auto_1fr]">
            <div className="flex gap-4"><Ring value={0.25} label="Sample: concepts verified" /><Ring value={0.5} color="#80C9EE" label="Sample: experiments" /></div>
            <div>
              <h2 className="text-3xl font-bold">Progress that means something.</h2>
              <p className="mt-2 text-muted">XP rewards discovering and testing ideas. Mastery is only awarded after a correct concept check, a sound explanation, and a correct answer on a new problem. The rings above are a sample. Yours fill in as you learn.</p>
              <Link href="/proof" className="btn-lime mt-4"><Target size={18} />See the assessment</Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="dark-surface bg-navy px-4 py-10 text-ivory/70"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4"><Logo dark /><p className="text-sm">Break your understanding. Rebuild it stronger. Progress is saved only in this browser.</p></div></footer>
    </div>
  );
}
