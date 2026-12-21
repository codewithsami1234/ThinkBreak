"use client";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, PartyPopper } from "lucide-react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/Nav";
import { LAB_COUNT } from "@/lib/progress";
import { Plot } from "@/components/Plot";
import { useProgress } from "@/components/Providers";
import { EXPLORER_FUNCTIONS, PRODUCT_FACTORS, deriv, oneSided, productParts, simpson, tangentLine, totalArea } from "@/lib/math";

const LABS = [
  { id: "constant", title: "Constant function" },
  { id: "derivative", title: "Derivative explorer" },
  { id: "integration", title: "Integration explorer" },
  { id: "function", title: "Function explorer" },
  { id: "limit", title: "Limit explorer" },
  { id: "product", title: "Product rule explorer" },
];
const C = { navy: "#17243A", lime: "#6FB300", coral: "#FF7868", sky: "#4BA8D6", lav: "#8E75E0" };
const r = (n: number, d = 3) => (!Number.isFinite(n) ? "undefined" : Math.abs(n) < 5e-7 ? 0 : Number(n.toFixed(d)));

function Done({ id, ok, hint }: { id: string; ok: boolean; hint: string }) {
  const { state, record } = useProgress();
  const [just, setJust] = useState(false);
  const done = state.labs.includes(id);
  return (
    <div className={`mt-4 rounded-2xl p-4 transition-colors ${done ? "bg-lime/40" : "bg-navy/5"}`}>
      {done ? (
        <motion.p initial={just ? { scale: 0.9, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14 }} className="flex items-center gap-2 font-semibold"><PartyPopper className="shrink-0" />Experiment complete. XP is awarded once per experiment.</motion.p>
      ) : (
        <>
          <p className="mb-3 text-sm text-navy/70" aria-live="polite">{ok ? "Goal reached. Lock it in." : hint}</p>
          <button className={ok ? "btn-lime animate-pulse" : "btn-lime"} disabled={!ok} onClick={() => { setJust(true); record({ type: "lab", labId: id }); }}>Complete experiment</button>
        </>
      )}
    </div>
  );
}

function Objective({ goal, task }: { goal: string; task: string }) {
  return (
    <div className="mb-5 grid gap-3 rounded-2xl bg-lavender/30 p-4 text-sm sm:grid-cols-2">
      <p><b className="font-display">Learning objective.</b> {goal}</p>
      <p><b className="font-display">Your task.</b> {task}</p>
    </div>
  );
}

function Reflect({ q, options, answer, value, onChange }: { q: string; options: string[]; answer: number; value: number | null; onChange: (i: number) => void }) {
  const name = q.slice(0, 12);
  return (
    <fieldset className="rounded-2xl border border-navy/10 p-4">
      <legend className="px-2 font-semibold">Reflection: {q}</legend>
      {options.map((o, i) => <label key={o} className="flex min-h-11 items-start gap-2 py-1.5"><input className="mt-1.5" type="radio" name={name} checked={value === i} onChange={() => onChange(i)} />{o}</label>)}
      {value !== null && <p className={`mt-2 text-sm font-semibold ${value === answer ? "" : "text-coral"}`} role="status">{value === answer ? "Yes. That is the key idea." : "Not quite. Go back to the graph and numbers, then try again."}</p>}
    </fieldset>
  );
}

function ConstantLab() {
  const [c, setC] = useState(5);
  const [tried, setTried] = useState<number[]>([5]);
  const [answer, setAnswer] = useState<string | null>(null);
  const f = () => c;
  const xs = [-2, 0, 3];
  const set = (v: number) => { setC(v); setTried((t) => (t.includes(v) ? t : [...t, v])); };
  const goal = [1, 5, 20].every((v) => tried.includes(v)) && answer === "zero";
  return (
    <>
    <Objective goal="See that a constant function can sit at any height while its slope stays 0." task="Set c to 1, 5 and 20, then answer the question." />
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <Plot title="Constant function and its derivative" x={[-5, 5]} y={[-30, 30]} series={[{ fn: f, color: C.navy, label: `f(x) = ${c}` }, { fn: (x) => deriv(() => c, x), color: C.coral, label: "f′(x) numeric", dashed: true }]} />
        <table className="mt-3 w-full text-sm tabular-nums"><thead><tr className="text-left text-muted"><th>x</th><th>f(x)</th><th>f′(x)</th></tr></thead>
          <tbody>{xs.map((x) => <tr key={x}><td>{x}</td><td>{f()}</td><td>{r(deriv(f, x))}</td></tr>)}</tbody></table>
      </div>
      <div className="space-y-4">
        <label className="block font-semibold" htmlFor="c">Constant c = {c}</label>
        <input id="c" type="range" min={-30} max={30} value={c} onChange={(e) => set(Number(e.target.value))} />
        <div className="flex gap-2" role="group" aria-label="Quick values">
          {[1, 5, 20].map((v) => <button key={v} className={`tab ${tried.includes(v) ? "bg-lime" : "bg-white"}`} onClick={() => set(v)}>c = {v}</button>)}
        </div>
        <p className="text-sm text-muted">Try c = 1, 5 and 20. The function value changes. The slope does not.</p>
        <fieldset className="rounded-2xl border border-navy/10 p-4">
          <legend className="px-2 font-semibold">What happens to the derivative if the constant changes from 5 to 20?</legend>
          {[["zero", "It remains zero"], ["x4", "It becomes four times larger"], ["20", "It becomes 20"]].map(([v, l]) => (
            <label key={v} className="flex min-h-11 items-center gap-2"><input type="radio" name="q" checked={answer === v} onChange={() => setAnswer(v)} />{l}</label>
          ))}
          {answer && <p className={`mt-2 text-sm font-semibold ${answer === "zero" ? "" : "text-coral"}`}>{answer === "zero" ? "Correct: f′ = 0 for every constant." : "Not quite. Look at the dashed line while you change c."}</p>}
        </fieldset>
        <Done id="constant" ok={goal} hint="Try c = 1, 5 and 20, then answer the question correctly." />
      </div>
    </div>
    </>
  );
}

function DerivativeLab() {
  const [fid, setFid] = useState("square");
  const [x0, setX0] = useState(1);
  const [seen, setSeen] = useState<number[]>([]);
  const [cubicFlat, setCubicFlat] = useState(false);
  const [cornerSeen, setCornerSeen] = useState(false);
  const [refl, setRefl] = useState<number | null>(null);
  const F = EXPLORER_FUNCTIONS.find((f) => f.id === fid)!;
  const { left, right } = oneSided(F.f, x0, 1e-4);
  const corner = Math.abs(left - right) > 0.01;
  const T = tangentLine(F.f, x0);
  const slope = corner ? NaN : T.m;
  const exact = F.df(x0);
  useEffect(() => {
    setSeen((s) => (s.includes(x0) ? s : [...s, x0]));
    if (fid === "cube" && Math.abs(x0) < 1e-9 && !corner) setCubicFlat(true);
    if (fid === "abs" && Math.abs(x0) < 1e-9 && corner) setCornerSeen(true);
  }, [x0, fid, corner]);
  const goal = seen.length >= 5 && cubicFlat && cornerSeen && refl === 1;
  return (
    <>
      <Objective goal="Read a derivative as the slope of the tangent, and learn when a flat tangent is, or is not, a maximum or minimum, and when no tangent exists." task="Move x₀ to 5 positions. On x³ put x₀ at 0. On |x| put x₀ at 0. Then answer the reflection." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Plot title="Function, its derivative curve and the tangent line" x={[-3, 3]} y={[-6, 6]} series={[{ fn: F.f, color: C.navy, label: F.tex }, { fn: F.df, color: C.coral, label: "f′(x) (slope curve)", dashed: true }, ...(corner ? [] : [{ fn: T.at, color: C.sky, label: "tangent line y(x)" }])]} points={[{ x: x0, y: F.f(x0), color: C.lime, label: "x₀" }]} />
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose function">
            {EXPLORER_FUNCTIONS.map((f) => <button key={f.id} aria-pressed={fid === f.id} onClick={() => setFid(f.id)} className={`tab ${fid === f.id ? "bg-navy text-ivory" : "bg-white"}`}>{f.label}</button>)}
          </div>
          <label htmlFor="x0" className="block font-semibold">Point x₀ = {x0.toFixed(2)}</label>
          <input id="x0" type="range" min={-3} max={3} step={0.01} value={x0} onChange={(e) => setX0(Number(e.target.value))} />
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-navy/5 p-3"><dt className="text-muted">f(x₀)</dt><dd className="font-display text-xl">{r(F.f(x0))}</dd></div>
            <div className={`rounded-2xl p-3 ${corner ? "bg-coral/25" : "bg-sky/25"}`}><dt className="text-muted">Slope m = f′(x₀)</dt><dd className="font-display text-xl">{corner ? "does not exist" : r(slope)}</dd></div>
            <div className="rounded-2xl bg-navy/5 p-3"><dt className="text-muted">Slope from the left</dt><dd className="font-display text-xl">{r(left, 2)}</dd></div>
            <div className="rounded-2xl bg-navy/5 p-3"><dt className="text-muted">Slope from the right</dt><dd className="font-display text-xl">{r(right, 2)}</dd></div>
          </dl>
          {!corner && <p className="rounded-2xl bg-sky/20 p-3 font-mono text-sm" data-testid="tangent-eq">Tangent line: y = {r(T.m)}·(x {x0 < 0 ? "+" : "−"} {Math.abs(x0).toFixed(2)}) + {r(T.y0)}</p>}
          {!corner && Number.isFinite(exact) && <p className="text-xs text-muted">Numeric slope {r(slope, 4)} vs exact formula {r(exact, 4)}: {Math.abs(slope - exact) < 1e-3 ? "they agree" : "they differ"}. The slope m is one number. The graph tooltip reports y-values of each curve at the cursor, which are not slopes.</p>}
          {corner && <p className="rounded-2xl bg-coral/20 p-3 text-sm font-medium" role="status">Corner: the function is continuous here, but the two slopes disagree, so there is no derivative.</p>}
          <Reflect q="On f(x) = x³ the tangent at x = 0 is flat. What does that tell you?" answer={1} value={refl} onChange={setRefl} options={["x = 0 must be a maximum or minimum.", "x = 0 is a candidate. You still have to check whether f′ changes sign.", "The function must be 0 everywhere."]} />
          <Done id="derivative" ok={goal} hint={`Positions ${Math.min(seen.length, 5)}/5 · x³ flat tangent at 0: ${cubicFlat ? "done" : "not yet"} · |x| corner at 0: ${cornerSeen ? "done" : "not yet"} · reflection: ${refl === 1 ? "done" : "not yet"}`} />
        </div>
      </div>
    </>
  );
}

const LIMS = [
  { id: "hole", tex: "f(x) = (x² − 1)/(x − 1)", a: 1, lim: 2, f: (x: number) => (x * x - 1) / (x - 1), x: [-1, 3] as [number, number] },
  { id: "sinc", tex: "f(x) = sin(x)/x", a: 0, lim: 1, f: (x: number) => Math.sin(x) / x, x: [-6, 6] as [number, number] },
];

function LimitLab() {
  const [id, setId] = useState("hole");
  const [k, setK] = useState(0.5);
  const [ans, setAns] = useState<string | null>(null);
  const L = LIMS.find((l) => l.id === id)!;
  const d = 10 ** -k;
  const fl = L.f(L.a - d), fr = L.f(L.a + d);
  const correct = ans === String(L.lim);
  return (
    <>
    <Objective goal="A limit describes where f(x) is heading as x gets close to a point. The value at the point itself is not used." task="Shrink the distance to 0.01 or less and read both sides, then pick the limit." />
    <div className="grid gap-6 lg:grid-cols-2">
      <Plot title="Approaching a point from both sides" x={L.x} y={[-2, 4]} series={[{ fn: L.f, color: C.navy, label: L.tex }]} points={[{ x: L.a - d, y: fl, color: C.sky, label: "left" }, { x: L.a + d, y: fr, color: C.coral, label: "right" }, { x: L.a, y: L.lim, color: "#fff", hollow: true }]} />
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose function">
          {LIMS.map((l) => <button key={l.id} aria-pressed={id === l.id} onClick={() => { setId(l.id); setAns(null); }} className={`tab ${id === l.id ? "bg-navy text-ivory" : "bg-white"}`}>{l.id === "hole" ? "(x²−1)/(x−1) at 1" : "sin x / x at 0"}</button>)}
        </div>
        <label htmlFor="k" className="block font-semibold">Distance from x = {L.a}: {d < 0.001 ? d.toExponential(1) : d.toFixed(3)}</label>
        <input id="k" type="range" min={0} max={3.5} step={0.1} value={k} onChange={(e) => setK(Number(e.target.value))} />
        <table className="w-full text-sm"><thead><tr className="text-left text-muted"><th>x</th><th>f(x)</th></tr></thead>
          <tbody><tr><td>{L.a} − {d < 0.001 ? d.toExponential(1) : d.toFixed(3)}</td><td>{r(fl, 5)}</td></tr><tr><td>{L.a} + {d < 0.001 ? d.toExponential(1) : d.toFixed(3)}</td><td>{r(fr, 5)}</td></tr><tr className="font-semibold"><td>{L.a} (exactly)</td><td>{r(L.f(L.a))}</td></tr></tbody></table>
        <fieldset className="rounded-2xl border border-navy/10 p-4">
          <legend className="px-2 font-semibold">What does f(x) approach as x → {L.a}?</legend>
          {["2", "1", "It does not exist"].map((v) => <label key={v} className="flex min-h-11 items-center gap-2"><input type="radio" name="lq" checked={ans === v} onChange={() => setAns(v)} />{v}</label>)}
          {ans && <p className={`mt-2 text-sm font-semibold ${correct ? "" : "text-coral"}`} role="status">{correct ? "Correct. The value at the hole never mattered." : "Not quite. Shrink the distance and watch both rows."}</p>}
        </fieldset>
        <Done id="limit" ok={k >= 2 && correct} hint="Shrink the distance to 0.01 or less, then pick the right limit." />
      </div>
    </div>
    </>
  );
}

function IntegrationLab() {
  const [fid, setFid] = useState("sin");
  const [a, setA] = useState(0);
  const [b, setB] = useState(Math.PI);
  const [cancel, setCancel] = useState(false);
  const [refl, setRefl] = useState<number | null>(null);
  const F = EXPLORER_FUNCTIONS.find((f) => f.id === fid)!;
  const signed = useMemo(() => simpson(F.f, a, b), [F, a, b]);
  const area = useMemo(() => totalArea(F.f, a, b), [F, a, b]);
  useEffect(() => { if (area > 1 && Math.abs(signed) < 0.05) setCancel(true); }, [area, signed]);
  return (
    <>
    <Objective goal="A definite integral adds up signed area: regions below the axis count negatively and can cancel regions above it." task="Choose sin x and move the bounds until the total area is above 1 but the signed integral is about 0. Then answer the reflection." />
    <div className="grid gap-6 lg:grid-cols-2">
      <Plot title="Area under a curve" x={[-1, 7]} y={[-5, 5]} series={[{ fn: F.f, color: C.navy, label: F.tex }]} shade={a < b ? { fn: F.f, a, b, color: signed >= 0 ? "#C5F36A" : "#FF7868" } : undefined} />
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose function">
          {EXPLORER_FUNCTIONS.filter((f) => ["square", "sin", "line"].includes(f.id)).map((f) => <button key={f.id} aria-pressed={fid === f.id} onClick={() => setFid(f.id)} className={`tab ${fid === f.id ? "bg-navy text-ivory" : "bg-white"}`}>{f.label}</button>)}
        </div>
        <label htmlFor="a" className="block font-semibold">Lower bound a = {a.toFixed(2)}</label>
        <input id="a" type="range" min={-1} max={6.5} step={0.05} value={a} onChange={(e) => setA(Math.min(Number(e.target.value), b - 0.05))} />
        <label htmlFor="b" className="block font-semibold">Upper bound b = {b.toFixed(2)}</label>
        <input id="b" type="range" min={-0.9} max={7} step={0.05} value={b} onChange={(e) => setB(Math.max(Number(e.target.value), a + 0.05))} />
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-lime/40 p-3"><dt className="text-muted">Signed integral ∫ f dx</dt><dd className="font-display text-xl">{r(signed)}</dd></div>
          <div className="rounded-2xl bg-sky/30 p-3"><dt className="text-muted">Total area ∫ |f| dx</dt><dd className="font-display text-xl">{r(area)}</dd></div>
        </dl>
        <p className="text-sm text-muted">Green regions add, coral regions subtract. Choose sin x and stretch the bounds to cover a full wave.</p>
        <Reflect q="∫ from 0 to 2π of sin x dx is 0 although the shaded region clearly has area. Why?" answer={1} value={refl} onChange={setRefl} options={["The integral only counts the first bump.", "Area below the axis counts negatively and cancels the area above.", "sin x is not integrable."]} />
        <Done id="integration" ok={cancel && refl === 1} hint={`Cancelling bounds found: ${cancel ? "done" : "not yet (total area above 1, signed integral about 0)"} · reflection: ${refl === 1 ? "done" : "not yet"}`} />
      </div>
    </div>
    </>
  );
}

function FunctionLab() {
  const [fid, setFid] = useState("square");
  const [x, setX] = useState(2);
  const [inputs, setInputs] = useState<number[]>([]);
  const [fns, setFns] = useState<string[]>([]);
  const [refl, setRefl] = useState<number | null>(null);
  const F = EXPLORER_FUNCTIONS.find((f) => f.id === fid)!;
  useEffect(() => {
    setInputs((s) => (s.includes(x) ? s : [...s, x]));
    setFns((s) => (s.includes(fid) ? s : [...s, fid]));
  }, [x, fid]);
  return (
    <>
    <Objective goal="A function sends each input to exactly one output. Graphs let you see that rule and its symmetry." task="Try 6 different inputs on at least 2 functions, then answer the reflection." />
    <div className="grid gap-6 lg:grid-cols-2">
      <Plot title="Function input and output" x={[-3, 3]} y={[-6, 6]} series={[{ fn: F.f, color: C.navy, label: F.tex }]} points={[{ x, y: F.f(x), color: C.lime }]} />
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose function">
          {EXPLORER_FUNCTIONS.map((f) => <button key={f.id} aria-pressed={fid === f.id} onClick={() => setFid(f.id)} className={`tab ${fid === f.id ? "bg-navy text-ivory" : "bg-white"}`}>{f.label}</button>)}
        </div>
        <label htmlFor="fx" className="block font-semibold">Input x = {x.toFixed(2)}</label>
        <input id="fx" type="range" min={-3} max={3} step={0.25} value={x} onChange={(e) => setX(Number(e.target.value))} />
        <p className="rounded-2xl bg-navy/5 p-4 font-display text-2xl">f({x.toFixed(2)}) = {r(F.f(x))}</p>
        <p className="text-sm text-muted">Each input gives exactly one output. Compare x and −x for different functions: which are symmetric?</p>
        <Reflect q="How many outputs can a function give for one input?" answer={0} value={refl} onChange={setRefl} options={["Exactly one.", "One or more, depending on the input.", "None, if the input is negative."]} />
        <Done id="function" ok={inputs.length >= 6 && fns.length >= 2 && refl === 0} hint={`Inputs ${Math.min(inputs.length, 6)}/6 · functions ${Math.min(fns.length, 2)}/2 · reflection: ${refl === 0 ? "done" : "not yet"}`} />
      </div>
    </div>
    </>
  );
}

function ProductLab() {
  const [fi, setFi] = useState("x");
  const [gi, setGi] = useState("x2");
  const [x0, setX0] = useState(1);
  const [pairs, setPairs] = useState<string[]>([]);
  const [xs, setXs] = useState<number[]>([]);
  const [refl, setRefl] = useState<number | null>(null);
  const f = PRODUCT_FACTORS.find((p) => p.id === fi)!, g = PRODUCT_FACTORS.find((p) => p.id === gi)!;
  const P = productParts(f.f, g.f, x0);
  const diff = P.wrong - P.trueD;
  useEffect(() => {
    setXs((s) => (s.includes(x0) ? s : [...s, x0]));
    if (Math.abs(diff) > 0.1) setPairs((s) => (s.includes(`${fi}|${gi}`) ? s : [...s, `${fi}|${gi}`]));
  }, [x0, fi, gi, diff]);
  const trueFn = (x: number) => productParts(f.f, g.f, x).trueD;
  const maxAbs = Math.max(Math.abs(P.term1), Math.abs(P.term1 + P.term2), Math.abs(P.wrong), 1e-9);
  const W = 300, mid = 150, k = 130 / maxAbs;
  const goal = pairs.length >= 2 && xs.length >= 3 && refl === 0;
  const Pick = ({ val, set, label }: { val: string; set: (v: string) => void; label: string }) => (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5"><span className="w-10 font-display font-bold">{label}</span>
      {PRODUCT_FACTORS.map((p) => <button key={p.id} aria-pressed={val === p.id} onClick={() => set(p.id)} className={`tab !min-h-9 !px-3 ${val === p.id ? "bg-navy text-ivory" : "bg-white"}`}>{p.label}</button>)}</div>
  );
  return (
    <>
      <Objective goal="When two factors both change, the product changes because of BOTH: (fg)′ = f′g + fg′. Multiplying the derivatives, f′g′, leaves out how each factor changes while the other holds its value." task="Pick two different factor pairs where the incorrect formula is off (by more than 0.1), look at 3 different x₀ values, then answer the reflection." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <Plot title="True product derivative versus the correct and incorrect formulas" x={[-2, 2]} y={[-12, 12]} series={[{ fn: trueFn, color: C.navy, label: "(fg)′ true (numeric)" }, { fn: (x) => productParts(f.f, g.f, x).correct, color: C.lime, label: "f′g + fg′ (correct)", dashed: true }, { fn: (x) => productParts(f.f, g.f, x).wrong, color: C.coral, label: "f′·g′ (incorrect)" }]} points={[{ x: x0, y: P.trueD, color: C.navy }, { x: x0, y: P.wrong, color: C.coral }]} />
          <svg viewBox={`0 0 ${W} 86`} className="w-full rounded-2xl bg-white ring-1 ring-navy/10" role="img" aria-label={`Bars: true derivative ${r(P.trueD)} made of two terms ${r(P.term1)} and ${r(P.term2)}; incorrect formula ${r(P.wrong)}`}>
            <line x1={mid} x2={mid} y1={6} y2={80} stroke="#17243A" strokeOpacity={0.4} />
            <rect x={Math.min(mid, mid + P.term1 * k)} y={12} width={Math.abs(P.term1 * k)} height={22} fill="#80C9EE" /><text x={8} y={28} fontSize="11" fill="#17243A">f′g</text>
            <rect x={Math.min(mid + P.term1 * k, mid + (P.term1 + P.term2) * k)} y={12} width={Math.abs(P.term2 * k)} height={22} fill="#C9B9F3" /><text x={W - 56} y={28} fontSize="11" fill="#17243A">+ fg′</text>
            <rect x={Math.min(mid, mid + P.wrong * k)} y={50} width={Math.abs(P.wrong * k)} height={22} fill="#FF7868" /><text x={8} y={66} fontSize="11" fill="#17243A">f′·g′</text>
          </svg>
        </div>
        <div className="space-y-4">
          <Pick val={fi} set={setFi} label="f =" /><Pick val={gi} set={setGi} label="g =" />
          <label htmlFor="px" className="block font-semibold">Point x₀ = {x0.toFixed(2)}</label>
          <input id="px" type="range" min={-2} max={2} step={0.05} value={x0} onChange={(e) => setX0(Number(e.target.value))} />
          <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3" data-testid="product-values">
            <div className="rounded-2xl bg-navy/5 p-3"><dt className="text-muted">f(x₀), g(x₀)</dt><dd className="font-display text-lg">{r(f.f(x0))}, {r(g.f(x0))}</dd></div>
            <div className="rounded-2xl bg-navy/5 p-3"><dt className="text-muted">f′(x₀), g′(x₀)</dt><dd className="font-display text-lg">{r(deriv(f.f, x0))}, {r(deriv(g.f, x0))}</dd></div>
            <div className="rounded-2xl bg-navy/10 p-3"><dt className="text-muted">True (fg)′ (numeric)</dt><dd className="font-display text-lg" data-testid="true-d">{r(P.trueD)}</dd></div>
            <div className="rounded-2xl bg-sky/30 p-3"><dt className="text-muted">Term f′g</dt><dd className="font-display text-lg">{r(P.term1)}</dd></div>
            <div className="rounded-2xl bg-lavender/40 p-3"><dt className="text-muted">Term fg′</dt><dd className="font-display text-lg">{r(P.term2)}</dd></div>
            <div className="rounded-2xl bg-lime/40 p-3"><dt className="text-muted">Correct f′g + fg′</dt><dd className="font-display text-lg" data-testid="correct-d">{r(P.correct)}</dd></div>
            <div className="rounded-2xl bg-coral/25 p-3"><dt className="text-muted">Incorrect f′·g′</dt><dd className="font-display text-lg" data-testid="wrong-d">{r(P.wrong)}</dd></div>
            <div className={`col-span-2 rounded-2xl p-3 ${Math.abs(diff) > 0.1 ? "bg-coral/25" : "bg-navy/5"}`}><dt className="text-muted">Incorrect minus true</dt><dd className="font-display text-lg" data-testid="diff-d">{r(diff)}</dd></div>
          </dl>
          <p className="text-sm text-muted">{Math.abs(diff) <= 0.1 ? "Here the wrong formula happens to land close to the truth. That is a coincidence of these numbers, so move x₀ or change a factor." : "The incorrect formula misses the true derivative here."}</p>
          <Reflect q="Why does the product rule need two terms?" answer={0} value={refl} onChange={setRefl} options={["Because f changes while g holds its value, and g changes while f holds its value. Both effects add up.", "Because derivatives always come in pairs.", "Because it makes the arithmetic easier."]} />
          <Done id="product" ok={goal} hint={`Factor pairs where f′g′ is off: ${Math.min(pairs.length, 2)}/2 · x₀ positions ${Math.min(xs.length, 3)}/3 · reflection: ${refl === 0 ? "done" : "not yet"}`} />
        </div>
      </div>
    </>
  );
}

export default function LabPage() {
  const [lab, setLab] = useState("constant");
  const { state } = useProgress();
  useEffect(() => { const l = new URLSearchParams(window.location.search).get("lab"); if (l && LABS.some((x) => x.id === l)) setLab(l); }, []);
  return (
    <>
      <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
        <PageHeader accent="#C9B9F3" title="Counterexample lab" intro="Every number and graph here is computed live from the function you pick: derivatives by central differences, integrals by Simpson’s rule." />
        <div role="tablist" aria-label="Experiments" className="mt-6 flex flex-wrap gap-2">
          {LABS.map((l) => (
            <button key={l.id} role="tab" aria-selected={lab === l.id} onClick={() => setLab(l.id)} className={`tab ${lab === l.id ? "bg-navy text-ivory" : "bg-white"}`}>
              {state.labs.includes(l.id) && <CheckCircle2 size={14} />}{l.title}
            </button>
          ))}
        </div>
        <section className="card mt-6" role="tabpanel">
          {lab === "constant" && <ConstantLab />}
          {lab === "derivative" && <DerivativeLab />}
          {lab === "integration" && <IntegrationLab />}
          {lab === "function" && <FunctionLab />}
          {lab === "limit" && <LimitLab />}
          {lab === "product" && <ProductLab />}
        </section>
      </main>
    </>
  );
}
