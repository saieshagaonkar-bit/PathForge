"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileUp,
  FolderGit2,
  GraduationCap,
  Lightbulb,
  Sparkles,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/progress";
import { usePathForge } from "@/context/pathforge-context";
import { SAMPLE_RESUME_TEXT } from "@/lib/mock-data";
import { extractTextFromPdf } from "@/lib/pdf-extract";
import type { ResumeProfile, Skill } from "@/lib/schemas";
import { cn } from "@/lib/utils";

function SkillLevelDots({ level }: { level: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5 ml-1.5"
      aria-label={`Level ${level} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((dot) => (
        <span
          key={dot}
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            dot <= level ? "bg-teal-600" : "bg-slate-200"
          )}
        />
      ))}
    </span>
  );
}

export default function ResumeAnalyzerPage() {
  const { state, isHydrated, saveProfile } = usePathForge();
  const [resumeInput, setResumeInput] = useState("");
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [extractingPdf, setExtractingPdf] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeText = resumeInput || state.resumeText;
  const profile = state.profile;

  const groupedSkills = useMemo(() => {
    if (!profile) return [];
    const groups = new Map<string, Skill[]>();
    for (const skill of profile.skills) {
      const cat = skill.category || "General";
      const list = groups.get(cat) ?? [];
      list.push(skill);
      groups.set(cat, list);
    }
    return Array.from(groups.entries());
  }, [profile]);

  async function runAnalysis(textToAnalyze: string) {
    setError(null);
    const trimmed = textToAnalyze.trim();
    if (trimmed.length < 20) {
      setError("Please upload a PDF or paste at least a few lines of your resume.");
      return;
    }

    setAnalyzing(true);
    try {
      const res = await fetch("/api/analyze-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze resume.");
      }

      const { _meta, ...profileData } = data as ResumeProfile & {
        _meta?: { source: string; notice?: string };
      };
      saveProfile(trimmed, profileData, _meta?.notice);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong analyzing your resume."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  async function handlePdfFile(file: File) {
    setError(null);
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      setError("Please select a PDF file, or switch to Paste Text.");
      return;
    }

    setFileName(file.name);
    setExtractingPdf(true);
    try {
      const text = await extractTextFromPdf(file);
      setResumeInput(text);
      setExtractingPdf(false);
      await runAnalysis(text);
    } catch (err) {
      setExtractingPdf(false);
      setError(
        err instanceof Error ? err.message : "Unable to read this PDF file."
      );
    }
  }

  async function handleTrySample() {
    setFileName("Aarav_Sharma_Sample_Resume.pdf");
    setResumeInput(SAMPLE_RESUME_TEXT);
    setInputMode("paste");
    await runAnalysis(SAMPLE_RESUME_TEXT);
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B192C] via-[#102542] to-[#0F3D4C] p-6 sm:p-8 text-white shadow-md">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 text-xs font-medium text-teal-200">
            <Sparkles className="h-3.5 w-3.5" />
            AI Career Intelligence for Students &amp; Freshers
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            Turn your resume into a living career roadmap.
          </h1>
          <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed">
            Upload your resume to extract a verified skill profile, uncover role-specific
            gaps, follow a free weekly study plan, and watch your Career Readiness Score
            climb with every milestone.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="button"
              onClick={handleTrySample}
              disabled={analyzing || extractingPdf}
              className="bg-teal-500 text-slate-950 font-semibold hover:bg-teal-400"
            >
              <Sparkles className="h-4 w-4" />
              Try with sample resume
            </Button>
            {profile && (
              <Link href="/careers">
                <Button
                  variant="outline"
                  className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  Continue to Career Matches
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Input Card */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Step 1: Upload or Paste Your Resume</CardTitle>
              <CardDescription>
                PDF text is extracted locally in your browser before AI skill mapping.
              </CardDescription>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setInputMode("upload")}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  inputMode === "upload"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                Upload PDF
              </button>
              <button
                type="button"
                onClick={() => setInputMode("paste")}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  inputMode === "paste"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                Paste Text
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {inputMode === "upload" ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const droppedFile = e.dataTransfer.files?.[0];
                if (droppedFile) handlePdfFile(droppedFile);
              }}
              className={cn(
                "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
                isDragging
                  ? "border-teal-500 bg-teal-50/70"
                  : "border-slate-300 bg-slate-50/70 hover:border-teal-400"
              )}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                <FileUp className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900">
                {extractingPdf
                  ? "Extracting text from PDF..."
                  : fileName
                    ? `Loaded: ${fileName}`
                    : "Drag & drop your PDF resume here"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Standard text-based PDFs up to 5 MB • Processed locally
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  if (chosen) handlePdfFile(chosen);
                }}
              />
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <Button
                  type="button"
                  variant="navy"
                  size="sm"
                  disabled={extractingPdf || analyzing}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Choose PDF File
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={extractingPdf || analyzing}
                  onClick={handleTrySample}
                >
                  Try with sample resume
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                value={activeText}
                onChange={(e) => setResumeInput(e.target.value)}
                rows={9}
                placeholder="Paste your resume text here (education, skills, projects, internships)..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {activeText.length} characters
                </span>
                <div className="flex items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={analyzing}
                    onClick={handleTrySample}
                  >
                    Load Sample
                  </Button>
                  <Button
                    type="button"
                    disabled={analyzing || activeText.trim().length < 20}
                    onClick={() => runAnalysis(activeText)}
                  >
                    <Sparkles className="h-4 w-4" />
                    {analyzing ? "Analyzing Resume..." : "Analyze Resume"}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loading Skeleton */}
      {(analyzing || extractingPdf) && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-8 w-24 rounded-full" />
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-56" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Extracted Profile Output */}
      {isHydrated && profile && !analyzing && (
        <section className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">{profile.name}</h2>
                <Badge variant="success">Profile Ready</Badge>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                <GraduationCap className="h-4 w-4 text-teal-600 shrink-0" />
                {profile.education}
              </p>
            </div>
            <Link href="/careers">
              <Button variant="navy" size="lg">
                Match Career Roles
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Grouped Skills */}
          <Card>
            <CardHeader>
              <CardTitle>Extracted Skill Profile ({profile.skills.length} skills)</CardTitle>
              <CardDescription>
                Dots indicate inferred proficiency (1 = listed/basic, 5 = strong project
                evidence).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {groupedSkills.map(([category, skills]) => (
                <div key={category} className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {category}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <div
                        key={skill.name}
                        className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800"
                      >
                        <span>{skill.name}</span>
                        <SkillLevelDots level={skill.level} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Projects & Strengths */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FolderGit2 className="h-5 w-5 text-teal-600" />
                  Key Projects &amp; Strengths
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {profile.strengths.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Standout Strengths
                    </h4>
                    <ul className="space-y-2">
                      {profile.strengths.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {profile.projects.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Highlighted Projects
                    </h4>
                    <ul className="space-y-2">
                      {profile.projects.map((proj, idx) => (
                        <li
                          key={idx}
                          className="rounded-lg border border-slate-200/80 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700"
                        >
                          {proj}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actionable Resume Feedback */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-500" />
                  Actionable Resume Feedback
                </CardTitle>
                <CardDescription>
                  Targeted improvements to boost recruiter callbacks.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {profile.resume_feedback.map((fb, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {fb.issue}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      <span className="font-semibold text-teal-700">Fix: </span>
                      {fb.suggestion}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
}
