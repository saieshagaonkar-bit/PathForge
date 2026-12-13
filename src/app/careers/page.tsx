"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  CircleAlert,
  IndianRupee,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { MatchRing } from "@/components/careers/match-ring";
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
import { computeEffectiveSkillMatch } from "@/lib/readiness";
import type { CareerRole } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export default function CareersPage() {
  const { state, isHydrated, saveCareers, chooseRole } = usePathForge();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoFetchedRef = useRef(false);

  const fetchMatches = useCallback(async () => {
    if (!state.profile) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/career-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: state.profile }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to match careers.");
      }
      saveCareers(data.roles, data._meta?.notice);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load career matches."
      );
    } finally {
      setLoading(false);
    }
  }, [state.profile, saveCareers]);

  useEffect(() => {
    if (
      isHydrated &&
      state.profile &&
      state.careers.length === 0 &&
      !loading &&
      !autoFetchedRef.current
    ) {
      autoFetchedRef.current = true;
      fetchMatches();
    }
  }, [isHydrated, state.profile, state.careers.length, loading, fetchMatches]);

  if (!isHydrated) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!state.profile) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <CardHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700">
            <Briefcase className="h-6 w-6" />
          </div>
          <CardTitle>Analyze Your Resume First</CardTitle>
          <CardDescription>
            PathForge needs your extracted skill profile to calculate explainable
            fresher career matches and skill gaps.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/">
            <Button>
              Go to Resume Analyzer
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const acquiredSet = new Set(state.acquiredSkills.map((s) => s.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Career Match &amp; Gap Analysis
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Top 5 fresher roles matched against{" "}
            <span className="font-medium text-slate-900">{state.profile.name}</span>
            &apos;s {state.profile.skills.length} extracted skills.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={fetchMatches}
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            {loading ? "Matching..." : "Re-run Match"}
          </Button>
          {state.selectedRole && (
            <Link href="/roadmap">
              <Button size="sm">
                Build Learning Path
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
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

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx}>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-16 w-16 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {state.careers.map((role: CareerRole) => {
            const isSelected = state.selectedRole?.role === role.role;
            const effectivePercent = isSelected
              ? computeEffectiveSkillMatch(state)
              : role.match_percent;

            return (
              <Card
                key={role.role}
                className={cn(
                  "transition-all",
                  isSelected
                    ? "border-teal-500 ring-2 ring-teal-500/20 shadow-md"
                    : "hover:border-slate-300"
                )}
              >
                <CardContent className="p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-start gap-4">
                      <MatchRing percent={effectivePercent} />
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-bold text-slate-900">
                            {role.role}
                          </h2>
                          {isSelected && (
                            <Badge variant="default">
                              <Sparkles className="h-3 w-3" />
                              Target Role
                            </Badge>
                          )}
                          <Badge
                            variant={
                              role.demand_level.toLowerCase() === "high"
                                ? "success"
                                : "secondary"
                            }
                          >
                            <TrendingUp className="h-3 w-3" />
                            {role.demand_level} Demand
                          </Badge>
                          <Badge variant="secondary">
                            <IndianRupee className="h-3 w-3" />
                            {role.avg_fresher_salary_inr}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                          {role.why_this_fits}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      {isSelected ? (
                        <Link href="/roadmap">
                          <Button variant="navy">
                            Go to Learning Path
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      ) : (
                        <Button
                          type="button"
                          onClick={() => chooseRole(role)}
                        >
                          Choose this role
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Explainable Breakdown */}
                  <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Matched Skills ({role.matched_skills.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {role.matched_skills.map((skill) => (
                          <Badge key={skill} variant="success">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700">
                        <CircleAlert className="h-3.5 w-3.5" />
                        Missing Skills to Close ({role.missing_skills.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {role.missing_skills.map((skill) => {
                          const acquired =
                            isSelected && acquiredSet.has(skill.toLowerCase());
                          return (
                            <Badge
                              key={skill}
                              variant={acquired ? "success" : "warning"}
                            >
                              {acquired ? `✓ ${skill} (Acquired)` : skill}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
