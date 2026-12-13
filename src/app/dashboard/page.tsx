"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Gauge,
  Map as MapIcon,
  MessageSquareCode,
  Sparkles,
  Target,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAnimatedNumber } from "@/components/layout/app-shell";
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
import { getAllRoadmapTaskIds, getNextBestAction } from "@/lib/readiness";

function ReadinessHeroGauge({ score }: { score: number }) {
  const [mountTarget, setMountTarget] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMountTarget(score));
    return () => cancelAnimationFrame(id);
  }, [score]);

  const animated = useAnimatedNumber(mountTarget, 850);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animated / 100) * circumference;

  const tier =
    score >= 80
      ? "Placement Ready"
      : score >= 55
      ? "Strong Momentum"
      : score >= 25
      ? "Building Foundation"
      : "Getting Started";

  return (
    <div className="flex items-center gap-6">
      <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
        <svg className="h-40 w-40 -rotate-90" viewBox="0 0 156 156" aria-hidden="true">
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="12"
          />
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute flex flex-col items-center text-center">
          <span className="text-4xl font-extrabold tracking-tight text-white">
            {animated}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-teal-200">
            / 100
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <Badge className="bg-teal-400/20 text-teal-200 border-teal-400/30">
          {tier}
        </Badge>
        <h2 className="text-xl sm:text-2xl font-bold text-white">
          Career Readiness Score
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed">
          Weighted composite: Skill Match (40%) + Roadmap Completion (30%) +
          Mock Interview Performance (30%).
        </p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { state, readiness, isHydrated } = usePathForge();

  if (!isHydrated) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const nextAction = getNextBestAction(state, readiness);
  const totalTasks = getAllRoadmapTaskIds(state.roadmapWeeks).length;
  const completedTasks = state.completedTaskIds.length;
  const latestInterview =
    state.interviewSessions[state.interviewSessions.length - 1];

  const chartData =
    state.readinessHistory.length > 0
      ? state.readinessHistory
      : [
          {
            label: "Start",
            score: readiness.total,
            timestamp: new Date().toISOString(),
            reason: "Baseline",
          },
        ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Readiness Intelligence Hub
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {state.profile
              ? `${state.profile.name}${
                  state.selectedRole ? ` • Targeting ${state.selectedRole.role}` : ""
                }`
              : "Track how your resume, roadmap, and interviews build placement readiness."}
          </p>
        </div>

        <Link href={nextAction.href}>
          <Button>
            <Sparkles className="h-4 w-4" />
            {nextAction.cta}
          </Button>
        </Link>
      </div>

      {/* Hero Readiness + Next Best Action */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3 border-none bg-gradient-to-br from-[#0B192C] via-[#102542] to-[#0F3D4C] text-white shadow-md">
          <CardContent className="p-6 sm:p-7 space-y-6">
            <ReadinessHeroGauge score={readiness.total} />

            {/* 3 Pillar Breakdown */}
            <div className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-white/10">
              <div className="rounded-xl bg-white/5 p-3">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Skill Match (40%)</span>
                  <span className="font-semibold text-teal-300">
                    {readiness.skillMatchWeighted}/40
                  </span>
                </div>
                <Progress
                  value={readiness.skillMatchRaw}
                  className="mt-2 bg-white/10"
                  indicatorClassName="bg-teal-400"
                />
              </div>

              <div className="rounded-xl bg-white/5 p-3">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Roadmap (30%)</span>
                  <span className="font-semibold text-teal-300">
                    {readiness.roadmapWeighted}/30
                  </span>
                </div>
                <Progress
                  value={readiness.roadmapRaw}
                  className="mt-2 bg-white/10"
                  indicatorClassName="bg-emerald-400"
                />
              </div>

              <div className="rounded-xl bg-white/5 p-3">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Interview (30%)</span>
                  <span className="font-semibold text-teal-300">
                    {readiness.interviewWeighted}/30
                  </span>
                </div>
                <Progress
                  value={readiness.interviewRaw}
                  className="mt-2 bg-white/10"
                  indicatorClassName="bg-sky-400"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Next Best Action Card */}
        <Card className="lg:col-span-2 flex flex-col justify-between border-teal-200 bg-teal-50/30">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700">
                <Target className="h-4 w-4" />
                Next Best Action
              </span>
              <Badge variant="default">{nextAction.impactLabel}</Badge>
            </div>
            <CardTitle className="mt-2 text-lg">{nextAction.title}</CardTitle>
            <CardDescription className="text-slate-600 leading-relaxed">
              {nextAction.description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href={nextAction.href}>
              <Button variant="navy" className="w-full">
                {nextAction.cta}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Score Over Time Chart + Progress Summary */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="h-5 w-5 text-teal-600" />
              Readiness Score Trajectory
            </CardTitle>
            <CardDescription>
              Every resume insight, roadmap milestone, and interview updates your
              trajectory.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 20, left: -10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#475569" }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: "#475569" }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      borderColor: "#cbd5e1",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Readiness Score"
                    stroke="#0d9488"
                    strokeWidth={3}
                    dot={{ r: 5, fill: "#0d9488", strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Progress Summary</CardTitle>
            <CardDescription>Live snapshot across PathForge modules.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <Compass className="h-4 w-4 shrink-0 text-teal-600 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold text-slate-900">Skill Profile</p>
                <p className="text-slate-600">
                  {state.profile
                    ? `${state.profile.skills.length} baseline skills + ${state.acquiredSkills.length} acquired`
                    : "No resume analyzed yet"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <MapIcon className="h-4 w-4 shrink-0 text-teal-600 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold text-slate-900">Learning Roadmap</p>
                <p className="text-slate-600">
                  {totalTasks > 0
                    ? `${completedTasks} of ${totalTasks} tasks completed (${readiness.roadmapRaw}%)`
                    : "Generate a roadmap from Career Match"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <MessageSquareCode className="h-4 w-4 shrink-0 text-teal-600 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold text-slate-900">Mock Interviews</p>
                <p className="text-slate-600">
                  {latestInterview
                    ? `${state.interviewSessions.length} completed • Latest: ${latestInterview.overallScore}%`
                    : "No interview sessions completed yet"}
                </p>
              </div>
            </div>

            {state.acquiredSkills.length > 0 && (
              <div className="pt-1">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <Award className="h-3.5 w-3.5" />
                  Newly Acquired Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {state.acquiredSkills.map((skill) => (
                    <Badge key={skill} variant="success">
                      <CheckCircle2 className="h-3 w-3" />
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
