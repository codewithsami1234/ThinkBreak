"use client";
import { useEffect, useId, useRef, useState } from "react";
import { sample, type Fn } from "@/lib/math";

export interface Series { fn: Fn; color: string; label: string; dashed?: boolean }
interface Props {
  series: Series[];
  x: [number, number];
  y?: [number, number];
  shade?: { fn: Fn; a: number; b: number; color: string };
  points?: { x: number; y: number; color: string; hollow?: boolean; label?: string }[];
  height?: number;
  title: string;
  xLabel?: string;
  yLabel?: string;
}

const nice = (v: number) => (Math.abs(v) < 1e-9 ? 0 : Number(v.toFixed(2)));
function ticks(a: number, b: number, n = 5) {
  const span = b - a, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let t = Math.ceil(a / step) * step; t <= b + 1e-9; t += step) out.push(nice(t));
  return out;
}

export function Plot({ series, x, y, shade, points = [], height = 300, title, xLabel = "x", yLabel = "y" }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(560);
  const [hx, setHx] = useState<number | null>(null);
  const descId = useId();
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const H = W < 420 ? Math.round(height * 0.85) : height;
  const padL = 44, padR = 14, padT = 14, padB = 34;
  const all = series.flatMap((s) => sample(s.fn, x[0], x[1], 200).map((p) => p.y));
  let [y0, y1] = y ?? [Math.min(...all, 0), Math.max(...all, 0)];
  if (y0 === y1) { y0 -= 1; y1 += 1; }
  if (!y) { const m = (y1 - y0) * 0.1; y0 -= m; y1 += m; }
  const sx = (v: number) => padL + ((v - x[0]) / (x[1] - x[0])) * (W - padL - padR);
  const sy = (v: number) => H - padB - ((Math.max(y0, Math.min(y1, v)) - y0) / (y1 - y0)) * (H - padT - padB);
  const path = (fn: Fn) => sample(fn, x[0], x[1], 260).map((p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ");
  const shadePath = () => {
    if (!shade) return "";
    const pts = sample(shade.fn, shade.a, shade.b, 200);
    if (!pts.length) return "";
    const base = sy(0);
    return `M${sx(pts[0].x)},${base} ` + pts.map((p) => `L${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ") + ` L${sx(pts[pts.length - 1].x)},${base} Z`;
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setHx(Math.max(x[0], Math.min(x[1], x[0] + ((px - padL) / (W - padL - padR)) * (x[1] - x[0]))));
  };
  const key = (e: React.KeyboardEvent) => {
    const step = (x[1] - x[0]) / 40;
    if (e.key === "ArrowRight") { e.preventDefault(); setHx((v) => Math.min(x[1], (v ?? (x[0] + x[1]) / 2) + step)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); setHx((v) => Math.max(x[0], (v ?? (x[0] + x[1]) / 2) - step)); }
    if (e.key === "Escape") setHx(null);
  };
  const readout = hx === null ? null : series.map((s) => ({ label: s.label, color: s.color, v: s.fn(hx) }));
  const tipW = 210, tipLeft = hx !== null && sx(hx) > W - tipW - 24;
  return (
    <figure ref={wrap} className="w-full">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block w-full touch-pan-y rounded-2xl bg-gradient-to-b from-ivory to-white ring-1 ring-navy/10" role="img" aria-label={title} aria-describedby={descId} tabIndex={0}
        onPointerMove={move} onPointerDown={move} onPointerLeave={(e) => e.pointerType === "mouse" && setHx(null)} onKeyDown={key}>
        {ticks(y0, y1).map((t) => (
          <g key={`y${t}`}><line x1={padL} x2={W - padR} y1={sy(t)} y2={sy(t)} stroke="#17243A" strokeOpacity={t === 0 ? 0.4 : 0.07} /><text x={padL - 8} y={sy(t) + 4} textAnchor="end" fontSize="11" fill="#747B89">{t}</text></g>
        ))}
        {ticks(x[0], x[1], W < 420 ? 4 : 6).map((t) => (
          <g key={`x${t}`}><line x1={sx(t)} x2={sx(t)} y1={padT} y2={H - padB} stroke="#17243A" strokeOpacity={t === 0 ? 0.4 : 0.07} /><text x={sx(t)} y={H - padB + 16} textAnchor="middle" fontSize="11" fill="#747B89">{t}</text></g>
        ))}
        <text x={W - padR} y={H - 4} textAnchor="end" fontSize="11" fontStyle="italic" fill="#747B89">{xLabel}</text>
        <text x={padL + 4} y={padT + 10} fontSize="11" fontStyle="italic" fill="#747B89">{yLabel}</text>
        {shade && <path d={shadePath()} fill={shade.color} fillOpacity={0.5} />}
        {series.map((s) => <path key={s.label} d={path(s.fn)} fill="none" stroke={s.color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={s.dashed ? "7 6" : undefined} />)}
        {points.map((p, i) => (
          <g key={i}><circle cx={sx(p.x)} cy={sy(p.y)} r={7} fill={p.hollow ? "#FFFFFF" : p.color} stroke="#17243A" strokeWidth={2.5} />
            {p.label && <text x={sx(p.x) + 11} y={sy(p.y) - 9} fontSize="11" fontWeight="600" fill="#17243A">{p.label}</text>}</g>
        ))}
        {hx !== null && readout && (
          <g pointerEvents="none">
            <line x1={sx(hx)} x2={sx(hx)} y1={padT} y2={H - padB} stroke="#17243A" strokeOpacity={0.5} strokeDasharray="3 3" />
            {readout.map((r) => Number.isFinite(r.v) && <circle key={r.label} cx={sx(hx)} cy={sy(r.v)} r={5} fill={r.color} stroke="#fff" strokeWidth={2} />)}
            <g transform={`translate(${tipLeft ? sx(hx) - tipW - 10 : sx(hx) + 10},${padT + 4})`}>
              <rect width={tipW} height={22 + readout.length * 16} rx={10} fill="#17243A" opacity={0.95} />
              <text x={10} y={16} fontSize="11" fill="#C5F36A" fontWeight="700">{xLabel} = {nice(hx)}</text>
              {readout.map((r, i) => <text key={r.label} x={10} y={32 + i * 16} fontSize="11" fill="#FAF7F0">{r.label}: {Number.isFinite(r.v) ? nice(r.v) : "undefined"}</text>)}
            </g>
          </g>
        )}
      </svg>
      <p id={descId} className="sr-only" aria-live="polite">{readout ? `At ${xLabel} = ${nice(hx!)}: ` + readout.map((r) => `${r.label} is ${Number.isFinite(r.v) ? nice(r.v) : "undefined"}`).join("; ") : "Focus the graph and use the left and right arrow keys to read values."}</p>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-navy/70">
        {series.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-2"><svg width="26" height="6" aria-hidden><line x1="2" x2="24" y1="3" y2="3" stroke={s.color} strokeWidth="4" strokeLinecap="round" strokeDasharray={s.dashed ? "5 5" : undefined} /></svg>{s.label}</span>
        ))}
        <span className="ml-auto hidden text-xs text-muted sm:inline">Hover, tap or use ← → to read values</span>
      </figcaption>
    </figure>
  );
}
