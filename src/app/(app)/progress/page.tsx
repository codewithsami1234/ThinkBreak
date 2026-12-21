"use client";
import { useState } from "react";
import { PageHeader, Ring } from "@/components/Nav";
import { useProgress } from "@/components/Providers";
import { BADGES, LAB_COUNT, LEVEL_XP, dayKey, level } from "@/lib/progress";
import { MISCONCEPTIONS } from "@/lib/misconceptions";

function XpHistory({ sessions }: { sessions: { ts: number; xp: number }[] }) {
  const pts = [...sessions].reverse().filter((s) => s.xp > 0);
  let run = 0; const series = pts.map((p) => (run += p.xp));
  if (series.length < 1) return <p className="mt-2 text-muted">Earn XP to see your history here.</p>;
  const W = 320, H = 90, max = series[series.length - 1] || 1;
  const xy = series.map((v, i) => [series.length === 1 ? W / 2 : 8 + (i * (W - 16)) / (series.length - 1), H - 8 - (v / max) * (H - 20)]);
  return (
    <figure className="mt-3"><svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-2xl bg-ivory ring-1 ring-navy/10" role="img" aria-label={`Cumulative XP over ${series.length} XP-earning activities, now ${max}`}>
      <path d={xy.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ")} fill="none" stroke="#17243A" strokeWidth={2.5} strokeLinejoin="round" />
      {xy.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="#C5F36A" stroke="#17243A" strokeWidth={1.5} />)}
    </svg><figcaption className="mt-1 text-xs text-muted">Cumulative XP across {series.length} XP-earning activities. Each source pays once.</figcaption></figure>
  );
}

export default function ProgressPage() {
  const { state, reset } = useProgress();
  const [confirm, setConfirm] = useState(false);
  const total = MISCONCEPTIONS.length;
  const last14 = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (13 - i)); return dayKey(d); });
  const rows = MISCONCEPTIONS.filter((m) => (state.attempts[m.id] ?? []).length > 0);
  return (
    <>
      <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
        <PageHeader accent="#C5F36A" title="Progress" intro="Everything here is earned from checked work, and saved only in this browser." />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card flex items-center gap-4"><Ring value={(state.xp % LEVEL_XP) / LEVEL_XP} label="Level progress" /><div><p className="text-sm text-muted">Level {level(state.xp)}</p><p className="font-display text-3xl font-bold">{state.xp} XP</p></div></div>
          <div className="card flex items-center gap-4"><Ring value={state.corrected.length / total} color="#80C9EE" label="Misconceptions corrected" /><div><p className="text-sm text-muted">Corrected</p><p className="font-display text-3xl font-bold">{state.corrected.length}/{total}</p></div></div>
          <div className="card flex items-center gap-4"><Ring value={state.labs.length / LAB_COUNT} color="#C9B9F3" label="Experiments" /><div><p className="text-sm text-muted">Experiments</p><p className="font-display text-3xl font-bold">{state.labs.length}/{LAB_COUNT}</p></div></div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="card">
            <h2 className="text-2xl font-bold">Before and after</h2>
            <p className="text-sm text-muted">First assessment attempt versus your latest, out of 3 checks.</p>
            {rows.length === 0 ? <p className="mt-4 text-muted">No assessments yet. Verify a misconception to see your change.</p> : (
              <ul className="mt-4 space-y-4">
                {rows.map((m) => { const a = state.attempts[m.id]; const first = a[0].score, now = a[a.length - 1].score; return (
                  <li key={m.id}><p className="text-sm font-semibold">{m.name}</p>
                    <div className="mt-1 grid grid-cols-[3.5rem_1fr_2rem] items-center gap-2 text-xs"><span>Before</span><div className="h-3 rounded-full bg-navy/10"><div className="h-3 rounded-full bg-coral" style={{ width: `${(first / 3) * 100}%` }} /></div><span>{first}/3</span>
                      <span>Latest</span><div className="h-3 rounded-full bg-navy/10"><div className="h-3 rounded-full bg-lime" style={{ width: `${(now / 3) * 100}%` }} /></div><span>{now}/3</span></div></li>
                ); })}
              </ul>
            )}
          </section>
          <section className="card">
            <h2 className="text-2xl font-bold">Streak: {state.streak} {state.streak === 1 ? "day" : "days"}</h2>
            <div className="mt-4 flex gap-1.5" role="img" aria-label="Activity over the last 14 days">
              {last14.map((d) => <i key={d} title={d} className={`h-8 flex-1 rounded-md ${state.days.includes(d) ? "bg-lime" : "bg-navy/10"}`} />)}
            </div>
            <h3 className="mt-6 font-display text-lg font-bold">XP history</h3>
            <XpHistory sessions={state.sessions} />
            <h3 className="mt-6 font-display text-lg font-bold">Achievements</h3>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {BADGES.map((b) => { const on = state.badges.includes(b.id); return <li key={b.id} className={`rounded-2xl p-3 text-sm transition ${on ? "bg-gradient-to-br from-lavender/70 to-sky/40 shadow-sm" : "bg-navy/5 text-muted"}`}><b>{b.title}</b>{on && <span className="chip ml-2 bg-lime py-0.5">earned</span>}<br />{b.desc}</li>; })}
            </ul>
          </section>
        </div>

        <section className="card mt-6">
          <h2 className="text-2xl font-bold">Practice history</h2>
          {state.sessions.length === 0 ? <p className="mt-2 text-muted">Nothing yet. Your sessions will appear here.</p> : (
            <ul className="mt-3 divide-y divide-navy/10">
              {state.sessions.map((s) => <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><span><b>{s.title}</b><span className="block text-sm text-muted">{s.detail} · {new Date(s.ts).toLocaleString()}</span></span><span className="chip bg-lime">+{s.xp} XP</span></li>)}
            </ul>
          )}
          <div className="mt-6 border-t border-navy/10 pt-4">
            {confirm ? <><span className="mr-3 text-sm">Erase all saved progress on this device?</span><button className="btn-navy mr-2" onClick={() => { reset(); setConfirm(false); }}>Erase</button><button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button></> : <button className="btn-ghost" onClick={() => setConfirm(true)}>Reset progress</button>}
          </div>
        </section>
      </main>
    </>
  );
}
