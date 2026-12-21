"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Award, Sparkles } from "lucide-react";
import { BADGES, EMPTY, applyEvent, type Event, type ProgressState } from "@/lib/progress";

interface Toast { id: number; title: string; body: string; kind: "xp" | "badge" }
interface Ctx { state: ProgressState; ready: boolean; record: (e: Event) => { xpGained: number; note: string }; reset: () => void }
const KEY = "thinkbreak:v1";
const C = createContext<Ctx | null>(null);
const BURST = ["#C5F36A", "#FF7868", "#80C9EE", "#C9B9F3", "#FAF7F0"];
function Burst({ n }: { n: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
      {Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2, d = 120 + ((i * 37) % 120);
        return <motion.i key={`${n}-${i}`} className="absolute bottom-24 right-24 block h-2.5 w-2.5 rounded-[3px]" style={{ background: BURST[i % 5] }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: Math.cos(a) * d * 1.6, y: Math.sin(a) * d - 80, opacity: 0, scale: 0.4, rotate: i * 40 }} transition={{ duration: 1.1, ease: "easeOut" }} />;
      })}
    </div>
  );
}
export const useProgress = () => {
  const c = useContext(C);
  if (!c) throw new Error("useProgress must be used inside Providers");
  return c;
};

export function Providers({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(EMPTY);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [burst, setBurst] = useState(0);
  const ref = useRef(state);
  const tid = useRef(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = { ...EMPTY, ...JSON.parse(raw) } as ProgressState;
        ref.current = parsed;
        setState(parsed);
      }
    } catch {
      /* corrupted storage: start fresh */
    }
    setReady(true);
  }, []);

  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = ++tid.current;
    setToasts((x) => [...x, { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 4200);
  }, []);

  const record = useCallback((e: Event) => {
    const r = applyEvent(ref.current, e);
    ref.current = r.state;
    setState(r.state);
    try { localStorage.setItem(KEY, JSON.stringify(r.state)); } catch { /* storage full or blocked */ }
    if (r.xpGained > 0 || r.newBadges.length) { setBurst((b) => b + 1); setTimeout(() => setBurst(0), 1300); }
    if (r.xpGained > 0) push({ kind: "xp", title: `+${r.xpGained} XP`, body: r.note });
    r.newBadges.forEach((b) => push({ kind: "badge", title: "Achievement unlocked", body: BADGES.find((x) => x.id === b)?.title ?? b }));
    return { xpGained: r.xpGained, note: r.note };
  }, [push]);

  const reset = useCallback(() => {
    ref.current = EMPTY;
    setState(EMPTY);
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  }, []);

  const value = useMemo(() => ({ state, ready, record, reset }), [state, ready, record, reset]);
  return (
    <MotionConfig reducedMotion="user"><C.Provider value={value}>
      <a href="#main" className="skip rounded-full bg-navy px-4 py-2 text-ivory">Skip to content</a>
      {children}
      {burst > 0 && <Burst n={burst} />}
      <div className="fixed bottom-4 left-4 right-4 z-50 flex flex-col items-end gap-2 sm:left-auto" role="status" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-ivory shadow-xl">
              <span className={`grid h-9 w-9 place-items-center rounded-full ${t.kind === "badge" ? "bg-lavender" : "bg-lime"} text-navy`}>
                {t.kind === "badge" ? <Award size={18} /> : <Sparkles size={18} />}
              </span>
              <span><b className="block font-display">{t.title}</b><span className="text-sm text-ivory/70">{t.body}</span></span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </C.Provider></MotionConfig>
  );
}
