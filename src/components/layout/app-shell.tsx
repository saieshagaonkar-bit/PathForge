"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Compass,
  FileText,
  Gauge,
  Info,
  Map,
  Menu,
  MessageSquareCode,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import { usePathForge } from "@/context/pathforge-context";
import { cn } from "@/lib/utils";
import { ResponsibleAiModalTrigger } from "./responsible-ai-modal";

const NAV_ITEMS = [
  { href: "/", label: "Resume Analyzer", icon: FileText, step: "1" },
  { href: "/careers", label: "Career Match", icon: Briefcase, step: "2" },
  { href: "/roadmap", label: "Learning Path", icon: Map, step: "3" },
  { href: "/interview", label: "Mock Interview", icon: MessageSquareCode, step: "4" },
  { href: "/dashboard", label: "Readiness Hub", icon: Gauge, step: "5" },
  { href: "/counselor", label: "Counselor View", icon: Users, step: "6" },
];

export function useAnimatedNumber(target: number, durationMs = 600) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const start = display;
    if (start === target) return;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (target - start) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);

  return display;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, readiness, apiNotice, setApiNotice, resetAll } = usePathForge();
  const [mobileOpen, setMobileOpen] = useState(false);
  const animatedScore = useAnimatedNumber(readiness.total);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B192C] text-white border-r border-slate-800/80">
        <div className="flex items-center gap-2.5 px-6 py-5 border-b border-white/10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 text-slate-950 shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight">PathForge</span>
            <p className="text-[11px] text-slate-300/80">Career Intelligence</p>
          </div>
        </div>

        {/* Persistent Readiness Widget */}
        <div className="mx-4 mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">
              Readiness Score
            </span>
            <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[11px] font-semibold text-teal-300">
              {animatedScore}/100
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${animatedScore}%` }}
            />
          </div>
          <p className="mt-2 truncate text-[11px] text-slate-300/90">
            {state.selectedRole
              ? `Target: ${state.selectedRole.role}`
              : state.profile
              ? `Profile: ${state.profile.name}`
              : "Upload resume to start"}
          </p>
        </div>

        {/* Nav Links */}
        <nav aria-label="Primary navigation" className="mt-5 flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-teal-500/15 text-teal-300 border border-teal-400/25"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                <span
                  className={cn(
                    "text-[10px] rounded-full px-1.5 py-0.5 font-mono",
                    active
                      ? "bg-teal-400/20 text-teal-200"
                      : "bg-white/5 text-slate-400"
                  )}
                >
                  {item.step}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/10 p-4 space-y-3">
          {state.profile && (
            <button
              type="button"
              onClick={resetAll}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Session
            </button>
          )}
          <div className="text-[11px] text-slate-400">
            Powered by Gemini 3.5 Flash-Lite • Local-only state
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-[#0B192C] px-4 py-3 text-white lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500 text-slate-950">
            <Compass className="h-4 w-4" />
          </div>
          <span className="font-bold tracking-tight">PathForge</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-full bg-teal-500/20 border border-teal-400/30 px-2.5 py-1 text-xs font-semibold text-teal-300"
          >
            Readiness: {animatedScore}/100
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-slate-800 bg-[#0B192C] px-4 py-3 text-white lg:hidden">
          <nav className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium",
                    active
                      ? "bg-teal-500/20 text-teal-300"
                      : "bg-white/5 text-slate-200"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-68 flex flex-col min-h-screen">
        {apiNotice && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 shrink-0 text-amber-700" />
                <span>{apiNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setApiNotice(null)}
                aria-label="Dismiss notice"
                className="rounded p-0.5 hover:bg-amber-200/60 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              PathForge — AI-powered Education &amp; Career Intelligence. Resume data
              stays in your browser; scores are guidance, not hiring decisions.
            </p>
            <ResponsibleAiModalTrigger />
          </div>
        </footer>
      </div>
    </div>
  );
}
