"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ResponsibleAiModalTrigger() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 underline-offset-4 hover:text-teal-700 hover:underline cursor-pointer"
      >
        <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
        Responsible AI &amp; Privacy
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="responsible-ai-title"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="responsible-ai-title"
                    className="text-base font-semibold text-slate-900"
                  >
                    Responsible AI &amp; Data Privacy
                  </h2>
                  <p className="text-xs text-slate-500">
                    How PathForge handles student data and AI evaluations
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Responsible AI dialog"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="font-medium text-slate-900">1. Local-First Privacy</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Your resume text, skill profile, roadmap progress, and mock interview
                  history stay in your browser&apos;s <code>localStorage</code>. PathForge has
                  no database and does not store personal resumes on any server.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="font-medium text-slate-900">2. Guidance, Not Decisions</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Career Readiness Scores (0–100) and role match percentages are
                  transparent formative indicators designed to guide study priorities—never
                  automated hiring or admission decisions.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="font-medium text-slate-900">3. AI Limitations &amp; Bias</p>
                <p className="mt-1 text-xs leading-relaxed">
                  LLM-generated feedback and salary ranges can reflect training-data biases
                  or regional variance. Always validate advice with mentors, official
                  documentation, and real job descriptions.
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <Button size="sm" onClick={() => setOpen(false)}>
                Got it
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
