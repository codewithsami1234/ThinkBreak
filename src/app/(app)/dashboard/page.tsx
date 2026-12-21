"use client";
import Link from "next/link";
import { ArrowRight, Beaker, Flame, Map, ShieldCheck } from "lucide-react";
import { PageHeader, Ring } from "@/components/Nav";
import { useProgress } from "@/components/Providers";
import { MISCONCEPTIONS } from "@/lib/misconceptions";
import { LAB_COUNT, nextChallenge, recommendations } from "@/lib/progress";

export default function Dashboard() {
  const { state, ready } = useProgress();
  const next = nextChallenge(state);
  const recs = recommendations(state).slice(0, 3);
  const total = MISCONCEPTIONS.length;
  const stat = (label: string, value: number, of: number, color: string) => (
    <div className="card flex items-center gap-4"><Ring value={of ? value / of : 0} color={color} size={76} label={label} /><div><p className="font-display text-3xl font-bold">{value}</p><p className="text-sm text-muted">{label}</p></div></div>
  );
  const fresh = ready && state.sessions.length === 0;
  return (
    <>
      <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
        <PageHeader accent="#C5F36A" title={fresh ? "Welcome. Let’s find your first misconception." : "Welcome back."} intro={<span className="inline-flex items-center gap-2"><Flame size={18} className="text-coral" />{state.streak > 0 ? `${state.streak}-day streak` : "Start a streak by completing any activity today."}</span>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stat("Concepts explored", state.discovered.length, total, "#80C9EE")}
          {stat("Verified concepts", state.corrected.length, total, "#C5F36A")}
          {stat("Misconceptions corrected", state.corrected.length, Math.max(state.discovered.length, 1), "#FF7868")}
          {stat("Experiments done", state.labs.length, LAB_COUNT, "#C9B9F3")}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <section className="card-dark dark-surface">
            <p className="text-sm text-lime">Recommended next challenge</p>
            {next ? <>
              <h2 className="mt-2 text-3xl font-bold">{next.text}</h2>
              <p className="mt-2 text-ivory/70">{next.kind === "proof" ? "You found this misconception. Prove it’s fixed with a new problem." : next.m.belief}</p>
              <Link className="btn-lime mt-5" href={next.href}>Start<ArrowRight size={18} /></Link>
            </> : <><h2 className="mt-2 text-3xl font-bold">You’ve verified every supported concept.</h2><p className="mt-2 text-ivory/70">More misconception rules are planned. Revisit the lab to keep exploring.</p><Link className="btn-lime mt-5" href="/lab">Open the lab</Link></>}
          </section>
          <section className="card">
            <h2 className="text-2xl font-bold">Explore</h2>
            <div className="mt-3 grid gap-2">
              {[["/break", "Break my thinking", ShieldCheck], ["/lab", "Counterexample lab", Beaker], ["/map", "Understanding map", Map]].map(([h, l, I]) => { const Icon = I as typeof Map; return <Link key={h as string} href={h as string} className="flex items-center justify-between rounded-2xl bg-navy/5 p-4 font-semibold transition hover:bg-lime/40"><span className="flex items-center gap-3"><Icon size={20} />{l as string}</span><ArrowRight size={18} /></Link>; })}
            </div>
            <p className="mt-3 text-sm text-muted">Subject: Mathematics (calculus). Other subjects aren’t built yet.</p>
          </section>
        </div>
        <section className="card mt-6">
          <h2 className="text-2xl font-bold">Recommended for you</h2>
          {recs.length === 0 ? <p className="mt-2 text-muted">You have verified everything supported. Revisit the lab to keep exploring.</p> : (
            <ul className="mt-3 grid gap-3 md:grid-cols-3">{recs.map((r) => <li key={r.href + r.text}><Link href={r.href} className="block h-full rounded-2xl bg-navy/5 p-4 transition hover:bg-lime/30"><b className="block">{r.text}</b><span className="mt-1 block text-sm text-muted">{r.why}</span></Link></li>)}</ul>
          )}
        </section>
        <section className="card mt-6">
          <h2 className="text-2xl font-bold">Learning journey</h2>
          <p className="text-sm text-muted">Each stop is a misconception: found, then verified with a transfer problem.</p>
          <ol className="mt-5 flex gap-3 overflow-x-auto pb-2">
            {MISCONCEPTIONS.map((m, k) => { const done = state.corrected.includes(m.id), found = state.discovered.includes(m.id); return (
              <li key={m.id} className="min-w-40 flex-1"><Link href={done ? `/proof?m=${m.id}` : found ? `/proof?m=${m.id}` : `/break?m=${m.id}`} className="block rounded-2xl p-3 text-sm ring-1 ring-navy/10 transition hover:-translate-y-0.5 hover:ring-navy/40" style={{ background: done ? "#C5F36A" : found ? "#FF786833" : "#17243A0A" }}>
                <span className="font-display text-xs font-bold">Stop {k + 1} · {done ? "Verified" : found ? "Found, verify it" : "Not started"}</span><span className="mt-1 block font-semibold leading-snug">{m.name}</span></Link></li>
            ); })}
          </ol>
        </section>
        <section className="card mt-6">
          <h2 className="text-2xl font-bold">Recent sessions</h2>
          {state.sessions.length === 0 ? <p className="mt-2 text-muted">No sessions yet. Try “Break my thinking” to begin.</p> : (
            <ul className="mt-3 divide-y divide-navy/10">{state.sessions.slice(0, 5).map((s) => <li key={s.id} className="flex justify-between gap-2 py-3"><span><b>{s.title}</b><span className="block text-sm text-muted">{s.detail}</span></span><span className="chip h-fit bg-lime">+{s.xp} XP</span></li>)}</ul>
          )}
        </section>
      </main>
    </>
  );
}
