"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgeCheck, ClipboardCheck, FlaskConical, Flame, Home, LayoutDashboard, Menu, Network, PanelLeftClose, PanelLeftOpen, ShieldQuestion, TrendingUp, X, Zap } from "lucide-react";
import { LEVEL_XP, level } from "@/lib/progress";
import { Logo } from "./Nav";
import { useProgress } from "./Providers";

const MAIN = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/break", label: "Break my thinking", Icon: ShieldQuestion },
  { href: "/lab", label: "Counterexample lab", Icon: FlaskConical },
  { href: "/map", label: "Understanding map", Icon: Network },
  { href: "/proof", label: "Proof of understanding", Icon: BadgeCheck },
  { href: "/progress", label: "Progress", Icon: TrendingUp },
];
const HELP = [
  { href: "/evaluation", label: "How it’s evaluated", Icon: ClipboardCheck },
  { href: "/", label: "About ThinkBreak", Icon: Home },
];

function SidebarBody({ collapsed, onNavigate, firstLink }: { collapsed: boolean; onNavigate?: () => void; firstLink?: React.Ref<HTMLAnchorElement> }) {
  const path = usePathname();
  const { state } = useProgress();
  const item = (l: (typeof MAIN)[number], ref?: React.Ref<HTMLAnchorElement>) => {
    const active = l.href === "/" ? path === "/" : path === l.href;
    return (
      <li key={l.href}>
        <Link ref={ref} href={l.href} onClick={onNavigate} aria-current={active ? "page" : undefined} title={collapsed ? l.label : undefined}
          className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition ${active ? "bg-lime text-navy" : "text-ivory/75 hover:bg-ivory/10 hover:text-ivory"} ${collapsed ? "justify-center" : ""}`}>
          <l.Icon size={19} className="shrink-0" aria-hidden />
          <span className={collapsed ? "sr-only" : ""}>{l.label}</span>
        </Link>
      </li>
    );
  };
  const pct = state.xp % LEVEL_XP;
  return (
    <div className="dark-surface flex h-full flex-col gap-6 p-3">
      <div className={`flex items-center ${collapsed ? "justify-center" : "px-2"} pt-1`}>{collapsed ? <Link href="/dashboard" aria-label="ThinkBreak dashboard" onClick={onNavigate}><svg width="30" height="30" viewBox="0 0 28 28" aria-hidden><rect width="28" height="28" rx="8" fill="#C5F36A" /><path d="M7 20 L12 8 L15 15 L18 11 L21 20" fill="none" stroke="#17243A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></Link> : <Logo dark />}</div>
      <nav aria-label="Main" className="flex-1">
        <ul className="space-y-1">{MAIN.map((l, i) => item(l, i === 0 ? firstLink : undefined))}</ul>
        <p className={`mb-1 mt-6 px-3 text-[11px] font-bold uppercase tracking-wider text-ivory/40 ${collapsed ? "sr-only" : ""}`}>Help</p>
        <ul className="space-y-1">{HELP.map((l) => item(l))}</ul>
      </nav>
      <div className={`rounded-2xl bg-ivory/10 p-3 text-ivory ${collapsed ? "text-center" : ""}`} aria-label="Level and XP summary" role="group">
        <div className={`flex items-center gap-2 text-sm font-semibold ${collapsed ? "flex-col" : ""}`}>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-lime font-display text-navy" title={`Level ${level(state.xp)}`}>{level(state.xp)}</span>
          {!collapsed && <span className="flex-1"><span className="block leading-tight">Level {level(state.xp)}</span><span className="text-xs text-ivory/60">{state.xp} XP</span></span>}
          <span className="inline-flex items-center gap-1 text-xs text-coral" title="Day streak"><Flame size={14} />{state.streak}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory/15" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={LEVEL_XP} aria-label="XP to next level"><i className="block h-full rounded-full bg-lime transition-all duration-700" style={{ width: `${pct}%` }} /></div>
        {!collapsed && <p className="mt-1 text-[11px] text-ivory/50">{LEVEL_XP - pct} XP to level {level(state.xp) + 1}</p>}
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { state } = useProgress();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => { try { setCollapsed(localStorage.getItem("thinkbreak:sidebar") === "1"); } catch { /* ignore */ } }, []);
  const toggle = () => setCollapsed((c) => { try { localStorage.setItem("thinkbreak:sidebar", c ? "0" : "1"); } catch { /* ignore */ } return !c; });

  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    firstLink.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menuBtn.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", key); };
  }, [open]);

  return (
    <div className="lg:flex">
      <aside aria-label="Sidebar" className={`sticky top-0 hidden h-screen shrink-0 bg-navy transition-[width] duration-300 lg:block ${collapsed ? "w-[76px]" : "w-64"}`}>
        <SidebarBody collapsed={collapsed} />
        <button onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-pressed={collapsed} className="absolute -right-3.5 top-6 grid h-7 w-7 place-items-center rounded-full bg-lime text-navy shadow ring-2 ring-ivory dark-surface">
          {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-navy/10 bg-ivory/90 px-3 py-2 backdrop-blur lg:hidden">
          <button ref={menuBtn} onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="drawer" className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-ivory"><Menu size={20} /></button>
          <Logo />
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-lime px-3 py-1 text-sm font-semibold"><Zap size={14} />{state.xp} XP</span>
        </header>
        {children}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" id="drawer" role="dialog" aria-modal="true" aria-label="Menu">
          <button aria-label="Close menu" className="absolute inset-0 bg-navy/60" onClick={() => { setOpen(false); menuBtn.current?.focus(); }} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-navy shadow-2xl">
            <button onClick={() => { setOpen(false); menuBtn.current?.focus(); }} aria-label="Close menu" className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full text-ivory hover:bg-ivory/10 dark-surface"><X size={20} /></button>
            <SidebarBody collapsed={false} firstLink={firstLink} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
