"use client";
import Link from "next/link";
import type { ReactNode } from "react";


export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-display text-xl font-bold ${dark ? "text-ivory" : "text-navy"}`} aria-label="ThinkBreak home">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden><rect width="28" height="28" rx="8" fill="#C5F36A" /><path d="M7 20 L12 8 L15 15 L18 11 L21 20" fill="none" stroke="#17243A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      ThinkBreak
    </Link>
  );
}

export function Ring({ value, size = 84, color = "#C5F36A", label }: { value: number; size?: number; color?: string; label?: string }) {
  const r = (size - 12) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, value));
  return (
    <svg width={size} height={size} role="img" aria-label={label ?? `${Math.round(v * 100)} percent`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#17243A" strokeOpacity={0.1} strokeWidth={10} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${c * v} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dasharray .6s" }} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="font-display" fontSize={size / 4.8} fontWeight={700} fill="#17243A">{Math.round(v * 100)}%</text>
    </svg>
  );
}

export function PageHeader({ title, intro, accent = "#C5F36A", children }: { title: string; intro?: ReactNode; accent?: string; children?: ReactNode }) {
  return (
    <div className="relative mb-8">
      <span className="mb-4 block h-1.5 w-16 rounded-full" style={{ background: accent }} />
      <h1 className="max-w-3xl text-[2.1rem] font-bold leading-[1.05] sm:text-5xl">{title}</h1>
      {intro && <p className="mt-3 max-w-2xl text-base text-navy/65 sm:text-lg">{intro}</p>}
      {children}
    </div>
  );
}
