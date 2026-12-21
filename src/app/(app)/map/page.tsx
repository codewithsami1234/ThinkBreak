"use client";
import { useState } from "react";
import { PageHeader } from "@/components/Nav";
import { useProgress } from "@/components/Providers";
import { CONCEPT_GRAPH, assessStatus, conceptStatus, missingPrereqs, recommendations, type NodeStatus } from "@/lib/progress";
import { CONCEPT_LABELS, MISCONCEPTIONS, type ConceptId } from "@/lib/misconceptions";
import Link from "next/link";

const STYLE: Record<NodeStatus, { fill: string; label: string }> = {
  mastered: { fill: "#C5F36A", label: "Verified" },
  practice: { fill: "#FF7868", label: "Needs practice" },
  prereq: { fill: "#C9B9F3", label: "Missing prerequisite" },
  explored: { fill: "#80C9EE", label: "Explored" },
  untouched: { fill: "#FFFFFF", label: "No evidence yet" },
};
const POS: Record<ConceptId, [number, number]> = { functions: [90, 60], limits: [260, 60], continuity: [430, 60], derivatives: [430, 190], optimization: [260, 320], integration: [600, 320] };

const ST_LABEL = { "not-started": "Not started", found: "Misconception found", attempted: "Attempted, not verified", verified: "Verified" } as const;
const ST_COLOR = { "not-started": "bg-navy/10", found: "bg-coral/40", attempted: "bg-sky/50", verified: "bg-lime" } as const;

function MapExtras() {
  const { state } = useProgress();
  const recs = recommendations(state);
  const counts = { found: state.discovered.length, verified: state.corrected.length };
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="card">
        <h2 className="text-2xl font-bold">Misconceptions and assessment status</h2>
        <p className="text-sm text-muted">{counts.found} found · {counts.verified} corrected and verified · {MISCONCEPTIONS.length} supported</p>
        <ul className="mt-3 divide-y divide-navy/10">
          {MISCONCEPTIONS.map((m) => { const st = assessStatus(state, m.id); return (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span className="min-w-0"><b className="block">{m.name}</b><span className="text-xs text-muted">{CONCEPT_LABELS[m.concept]}</span></span>
              <span className="flex items-center gap-2"><span className={`chip ${ST_COLOR[st]}`}>{ST_LABEL[st]}</span>
                <Link className="text-sm font-semibold underline" href={st === "not-started" ? `/break?m=${m.id}` : `/proof?m=${m.id}`}>{st === "not-started" ? "Test it" : st === "verified" ? "Review" : "Verify"}</Link></span>
            </li>); })}
        </ul>
      </section>
      <section className="card-dark dark-surface">
        <p className="text-sm text-lime">Suggested next learning activity</p>
        {recs[0] ? <><h2 className="mt-2 text-2xl font-bold">{recs[0].text}</h2><p className="mt-2 text-ivory/70">{recs[0].why}</p><Link href={recs[0].href} className="btn-lime mt-4">Go<span aria-hidden>→</span></Link></> : <><h2 className="mt-2 text-2xl font-bold">Everything supported is verified.</h2><p className="mt-2 text-ivory/70">Revisit the lab to keep exploring.</p></>}
      </section>
    </div>
  );
}

export default function MapPage() {
  const { state } = useProgress();
  const [sel, setSel] = useState<ConceptId>("derivatives");
  const node = CONCEPT_GRAPH.find((n) => n.id === sel)!;
  const st = conceptStatus(state, sel);
  const gaps = missingPrereqs(state, sel);
  const statusOf = (id: ConceptId): NodeStatus => (missingPrereqs(state, id).length && conceptStatus(state, id).status !== "mastered" && conceptStatus(state, id).status !== "practice" ? "prereq" : conceptStatus(state, id).status);
  return (
    <>
      <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
        <PageHeader accent="#80C9EE" title="Understanding map" intro="Colors come only from evidence you’ve produced here. Concepts without evidence stay white. ThinkBreak does not guess your level." />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="card overflow-x-auto p-4">
            <svg viewBox="0 0 700 400" className="min-w-[600px]" role="group" aria-label="Concept map">
              <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#17243A" /></marker></defs>
              {CONCEPT_GRAPH.flatMap((n) => n.needs.map((p) => {
                const [x1, y1] = POS[p], [x2, y2] = POS[n.id];
                const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
                return <line key={`${p}-${n.id}`} x1={x1 + (dx / d) * 62} y1={y1 + (dy / d) * 34} x2={x2 - (dx / d) * 66} y2={y2 - (dy / d) * 38} stroke="#17243A" strokeOpacity={0.5} strokeWidth={2} markerEnd="url(#arr)" />;
              }))}
              {CONCEPT_GRAPH.map((n) => {
                const [x, y] = POS[n.id]; const s = statusOf(n.id);
                return (
                  <g key={n.id} transform={`translate(${x},${y})`} role="button" tabIndex={0} aria-label={`${n.label}: ${STYLE[s].label}`} onClick={() => setSel(n.id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSel(n.id)} className="cursor-pointer outline-none transition-opacity hover:opacity-85 focus-visible:opacity-100">
                    <rect x={-62} y={-34} width={124} height={68} rx={22} fill={STYLE[s].fill} stroke="#17243A" strokeWidth={sel === n.id ? 4 : 1.5} style={{ filter: sel === n.id ? "drop-shadow(0 6px 10px rgba(23,36,58,.3))" : undefined }} />
                    <text textAnchor="middle" y={-2} fontSize="15" fontWeight="700" fill="#17243A" fontFamily="Space Grotesk Variable, sans-serif">{n.label}</text>
                    <text textAnchor="middle" y={16} fontSize="10.5" fill="#17243A" fillOpacity={0.7}>{STYLE[s].label}</text>
                  </g>
                );
              })}
            </svg>
            <ul className="mt-3 flex flex-wrap gap-3 text-xs">
              {(Object.keys(STYLE) as NodeStatus[]).map((k) => <li key={k} className="flex items-center gap-1"><i className="h-3 w-3 rounded border border-navy/40" style={{ background: STYLE[k].fill }} />{STYLE[k].label}</li>)}
            </ul>
          </div>
          <aside className="card" aria-live="polite">
            <h2 className="text-2xl font-bold">{node.label}</h2>
            <span className="chip mt-2" style={{ background: STYLE[statusOf(sel)].fill, border: "1px solid rgba(23,36,58,.3)" }}>{STYLE[statusOf(sel)].label}</span>
            <p className="mt-4 text-muted">{node.blurb}</p>
            <p className="mt-3 text-sm">{st.detail}</p>
            {node.needs.length > 0 && <p className="mt-3 text-sm"><b>Builds on:</b> {node.needs.map((n) => CONCEPT_LABELS[n]).join(", ")}</p>}
            {gaps.length > 0 && <p className="mt-2 rounded-2xl bg-lavender/40 p-3 text-sm">You’ve worked on this, but have no evidence yet for: <b>{gaps.map((g) => CONCEPT_LABELS[g]).join(", ")}</b>.</p>}
            {MISCONCEPTIONS.some((m) => m.concept === sel) ? (
              <Link className="btn-navy mt-4" href={`/break?m=${MISCONCEPTIONS.find((m) => m.concept === sel)!.id}`}>Test a belief here</Link>
            ) : <p className="mt-4 text-sm text-muted">No misconception rules exist for this concept yet.</p>}
          </aside>
        </div>
        <MapExtras />
      </main>
    </>
  );
}
