"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Hammer,
  Map as MapIcon,
  Sparkles,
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
import { Progress, Skeleton } from "@/components/ui/progress";
import { usePathForge } from "@/context/pathforge-context";
import {
  getAllRoadmapTaskIds,
  getTaskIdForProject,
  getTaskIdForTopic,
} from "@/lib/readiness";
import { cn } from "@/lib/utils";

export default function RoadmapPage() {
  const {
    state,
    readiness,
    isHydrated,
    saveRoadmap,
    toggleRoadmapTask,
  } = usePathForge();

  const [hoursPerWeek, setHoursPerWeek] = useState<number>(
    state.roadmapConfig.hoursPerWeek || 10
  );
  const [durationWeeks, setDurationWeeks] = useState<4 | 8 | 12>(
    state.roadmapConfig.durationWeeks || 4
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isHydrated) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!state.profile || !state.selectedRole) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <CardHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700">
            <MapIcon className="h-6 w-6" />
          </div>
          <CardTitle>
            {!state.profile ? "Analyze Your Resume First" : "Choose a Target Role First"}
          </CardTitle>
          <CardDescription>
            {!state.profile
              ? "Start by uploading or loading the sample resume so PathForge knows your baseline skills."
              : "Pick one of your top career matches so we can build a roadmap around your exact missing skills."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href={!state.profile ? "/" : "/careers"}>
            <Button>
              {!state.profile ? "Go to Resume Analyzer" : "Choose a Target Role"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const targetRole = state.selectedRole;
  const acquiredSet = new Set(state.acquiredSkills.map((s) => s.toLowerCase()));
  const completedSet = new Set(state.completedTaskIds);
  const totalTasks = getAllRoadmapTaskIds(state.roadmapWeeks).length;
  const completedCount = state.completedTaskIds.length;

  async function generatePlan() {
    if (!state.profile || !state.selectedRole) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/learning-path", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: state.profile,
          targetRole: state.selectedRole,
          hoursPerWeek,
          weeks: durationWeeks,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate learning path.");
      }
      saveRoadmap(
        data.weeks,
        { hoursPerWeek, durationWeeks },
        data._meta?.notice
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate learning path."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Personalized Learning Path
            </h1>
            <Badge variant="default">{targetRole.role}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Free, curated weekly roadmap (YouTube, freeCodeCamp, Official Docs, NPTEL).
            Check off tasks to raise your Readiness Score.
          </p>
        </div>

        {state.roadmapWeeks.length > 0 && (
          <Link href="/interview">
            <Button variant="navy">
              Practice Mock Interview
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>

      {/* Configurator + Gap Tracker */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Customize Schedule</CardTitle>
            <CardDescription>
              Adjust your weekly study hours and sprint length, then generate or refresh
              your plan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="hours-slider" className="font-medium text-slate-700">
                    Study Time / Week
                  </label>
                  <span className="font-semibold text-teal-700">
                    {hoursPerWeek} hrs/week
                  </span>
                </div>
                <input
                  id="hours-slider"
                  type="range"
                  min={4}
                  max={25}
                  step={1}
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>4 hrs (Light)</span>
                  <span>12 hrs (Balanced)</span>
                  <span>25 hrs (Intensive)</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-slate-700">
                  Roadmap Duration
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {([4, 8, 12] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setDurationWeeks(w)}
                      className={cn(
                        "rounded-lg border py-2 text-sm font-medium transition-colors cursor-pointer",
                        durationWeeks === w
                          ? "border-teal-600 bg-teal-50 text-teal-800"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      {w} Weeks
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Button type="button" disabled={loading} onClick={generatePlan}>
                <Sparkles className="h-4 w-4" />
                {loading
                  ? "Generating Roadmap..."
                  : state.roadmapWeeks.length > 0
                  ? "Regenerate Roadmap"
                  : "Generate My Learning Path"}
              </Button>
              {state.roadmapWeeks.length > 0 && (
                <div className="flex items-center gap-3 text-xs text-slate-600">
                  <span>
                    {completedCount}/{totalTasks} tasks done ({readiness.roadmapRaw}%)
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Missing vs Acquired Skills Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Skill Gap Tracker</CardTitle>
            <CardDescription>
              Completing weekly tasks automatically marks matching gaps as acquired.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-600">Effective Role Match</span>
                <span className="text-teal-700">{readiness.skillMatchRaw}%</span>
              </div>
              <Progress value={readiness.skillMatchRaw} />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {targetRole.missing_skills.map((skill) => {
                const isAcquired = acquiredSet.has(skill.toLowerCase());
                return (
                  <Badge
                    key={skill}
                    variant={isAcquired ? "success" : "warning"}
                  >
                    {isAcquired ? `✓ ${skill} (Acquired)` : skill}
                  </Badge>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx}>
              <CardContent className="p-6 space-y-3">
                <Skeleton className="h-5 w-56" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Timeline View */}
      {!loading && state.roadmapWeeks.length > 0 && (
        <div className="relative space-y-5 pl-4 sm:pl-6 before:absolute before:left-1.5 sm:before:left-2.5 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
          {state.roadmapWeeks.map((weekPlan) => {
            const weekIds = [
              ...weekPlan.topics.map((_, idx) =>
                getTaskIdForTopic(weekPlan.week, idx)
              ),
              getTaskIdForProject(weekPlan.week),
            ];
            const weekDone = weekIds.filter((id) => completedSet.has(id)).length;
            const allWeekDone = weekDone === weekIds.length;

            return (
              <div key={weekPlan.week} className="relative">
                {/* Timeline dot */}
                <span
                  className={cn(
                    "absolute -left-4 sm:-left-6 top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 text-[10px] font-bold",
                    allWeekDone
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : weekDone > 0
                      ? "border-teal-600 bg-teal-50 text-teal-700"
                      : "border-slate-300 bg-white text-slate-500"
                  )}
                >
                  {allWeekDone ? <Check className="h-3 w-3" /> : weekPlan.week}
                </span>

                <Card
                  className={cn(
                    allWeekDone && "border-emerald-200 bg-emerald-50/20"
                  )}
                >
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                          Week {weekPlan.week}
                        </span>
                        <CardTitle className="mt-0.5 text-lg">
                          {weekPlan.focus}
                        </CardTitle>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          <Clock className="h-3 w-3" />
                          ~{weekPlan.estimated_hours} hrs
                        </Badge>
                        <Badge variant={allWeekDone ? "success" : "default"}>
                          {weekDone}/{weekIds.length} completed
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Checkable Topics */}
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Topics &amp; Practice Tasks
                      </p>
                      <div className="space-y-2">
                        {weekPlan.topics.map((topic, idx) => {
                          const taskId = getTaskIdForTopic(weekPlan.week, idx);
                          const checked = completedSet.has(taskId);
                          return (
                            <label
                              key={taskId}
                              className={cn(
                                "flex items-start gap-3 rounded-lg border p-3 text-sm transition-colors cursor-pointer",
                                checked
                                  ? "border-emerald-200 bg-emerald-50/60 text-slate-700"
                                  : "border-slate-200 bg-white hover:bg-slate-50"
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleRoadmapTask(taskId, weekPlan)}
                                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                              />
                              <span
                                className={cn(
                                  checked && "line-through text-slate-500"
                                )}
                              >
                                {topic}
                              </span>
                            </label>
                          );
                        })}

                        {/* Mini Project as Checkable Task */}
                        {(() => {
                          const projId = getTaskIdForProject(weekPlan.week);
                          const checked = completedSet.has(projId);
                          return (
                            <label
                              className={cn(
                                "flex items-start gap-3 rounded-lg border p-3 text-sm transition-colors cursor-pointer",
                                checked
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                                  : "border-teal-200 bg-teal-50/40 hover:bg-teal-50/70"
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleRoadmapTask(projId, weekPlan)}
                                className="mt-0.5 h-4 w-4 rounded border-teal-400 text-teal-600 focus:ring-teal-500 cursor-pointer"
                              />
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-800">
                                  <Hammer className="h-3.5 w-3.5" />
                                  Weekly Mini-Project
                                </span>
                                <p
                                  className={cn(
                                    "text-sm",
                                    checked
                                      ? "line-through text-slate-500"
                                      : "text-slate-800"
                                  )}
                                >
                                  {weekPlan.mini_project}
                                </p>
                              </div>
                            </label>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Free Resources */}
                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <BookOpen className="h-3.5 w-3.5 text-teal-600" />
                        Free Recommended Resources
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {weekPlan.resources.map((res, rIdx) => {
                          const isHttp = res.url_hint.startsWith("http");
                          return (
                            <a
                              key={rIdx}
                              href={
                                isHttp
                                  ? res.url_hint
                                  : `https://www.google.com/search?q=${encodeURIComponent(
                                      res.title
                                    )}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs hover:border-teal-400 hover:bg-teal-50/40 transition-colors"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-medium text-slate-900">
                                  {res.title}
                                </p>
                                <p className="text-[11px] text-slate-500">{res.type}</p>
                              </div>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      )}

      {!loading && state.roadmapWeeks.length === 0 && (
        <Card className="border-dashed bg-slate-50/60">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-teal-600/80" />
            <p className="mt-3 text-base font-semibold text-slate-900">
              Ready to build your {durationWeeks}-week plan
            </p>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Click &ldquo;Generate My Learning Path&rdquo; above to create week-by-week
              milestones tailored to {targetRole.role}.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
