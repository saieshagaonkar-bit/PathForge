"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, BarChart3, CheckCircle2, Search, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import cohortRaw from "@/data/cohort.json";

interface CohortStudent {
  id: string;
  name: string;
  branch: string;
  targetRole: string;
  skillMatch: number;
  roadmapCompletion: number;
  interviewScore: number;
  missingSkills: string[];
  lastActiveDaysAgo: number;
}

interface EnrichedStudent extends CohortStudent {
  readinessScore: number;
  riskFactors: string[];
  isAtRisk: boolean;
}

function evaluateStudent(student: CohortStudent): EnrichedStudent {
  const readinessScore = Math.round(
    student.skillMatch * 0.4 +
      student.roadmapCompletion * 0.3 +
      student.interviewScore * 0.3
  );

  const factors: string[] = [];
  if (student.roadmapCompletion < 25) {
    factors.push(`Low roadmap progress (${student.roadmapCompletion}%)`);
  }
  if (student.interviewScore === 0) {
    factors.push("No mock interview attempted yet");
  } else if (student.interviewScore < 45) {
    factors.push(`Low mock interview score (${student.interviewScore}%)`);
  }
  if (student.skillMatch < 50) {
    factors.push(`High skill gap (${student.skillMatch}% match)`);
  }
  if (student.lastActiveDaysAgo >= 14) {
    factors.push(`Inactive for ${student.lastActiveDaysAgo} days`);
  }

  return {
    ...student,
    readinessScore,
    riskFactors: factors.slice(0, 3),
    isAtRisk: readinessScore < 45 || factors.length >= 2,
  };
}

export default function CounselorPage() {
  const [branchFilter, setBranchFilter] = useState<string>("All");
  const [search, setSearch] = useState("");

  const students = useMemo(
    () => (cohortRaw as CohortStudent[]).map(evaluateStudent),
    []
  );

  const branches = useMemo(() => {
    const set = new Set(students.map((s) => s.branch));
    return ["All", ...Array.from(set)];
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (branchFilter !== "All" && s.branch !== branchFilter) return false;
      if (
        search.trim() &&
        !`${s.name} ${s.targetRole} ${s.id}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [students, branchFilter, search]);

  const avgReadiness = useMemo(() => {
    if (filteredStudents.length === 0) return 0;
    return Math.round(
      filteredStudents.reduce((acc, s) => acc + s.readinessScore, 0) /
        filteredStudents.length
    );
  }, [filteredStudents]);

  const readyCount = useMemo(
    () => filteredStudents.filter((s) => s.readinessScore >= 70).length,
    [filteredStudents]
  );

  const atRiskStudents = useMemo(
    () =>
      filteredStudents
        .filter((s) => s.isAtRisk)
        .sort((a, b) => a.readinessScore - b.readinessScore),
    [filteredStudents]
  );

  const skillGapChartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const st of filteredStudents) {
      for (const sk of st.missingSkills) {
        counts.set(sk, (counts.get(sk) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([skill, count]) => ({ skill, students: count }))
      .sort((a, b) => b.students - a.students)
      .slice(0, 8);
  }, [filteredStudents]);

  const distributionData = useMemo(() => {
    const bands = [
      { band: "0–39 (Support)", count: 0, color: "#e11d48" },
      { band: "40–59 (Developing)", count: 0, color: "#f59e0b" },
      { band: "60–79 (On Track)", count: 0, color: "#0284c7" },
      { band: "80–100 (Ready)", count: 0, color: "#0d9488" },
    ];
    for (const s of filteredStudents) {
      if (s.readinessScore < 40) bands[0].count++;
      else if (s.readinessScore < 60) bands[1].count++;
      else if (s.readinessScore < 80) bands[2].count++;
      else bands[3].count++;
    }
    return bands;
  }, [filteredStudents]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Placement Counselor Cohort View
            </h1>
            <Badge variant="secondary">30 Seeded Mock Students</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Identify cohort-wide skill gaps, track readiness distribution, and spot
            at-risk students with explainable rule-based flags.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {branches.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBranchFilter(b)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                branchFilter === b
                  ? "border-teal-600 bg-teal-50 text-teal-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Active Cohort</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {filteredStudents.length}
              </p>
            </div>
            <Users className="h-8 w-8 text-teal-600/80" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Avg Readiness</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {avgReadiness}/100
              </p>
            </div>
            <BarChart3 className="h-8 w-8 text-sky-600/80" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Placement Ready (&ge;70)
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {readyCount}
              </p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-emerald-600/80" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">At-Risk Flagged</p>
              <p className="mt-1 text-2xl font-bold text-rose-700">
                {atRiskStudents.length}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-rose-600/80" />
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Cohort Skill Gaps</CardTitle>
            <CardDescription>
              Number of students missing each high-demand role skill.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={skillGapChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="skill"
                    width={145}
                    tick={{ fontSize: 11, fill: "#334155" }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="students"
                    name="Students Missing"
                    fill="#0d9488"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Placement-Readiness Distribution
            </CardTitle>
            <CardDescription>
              Cohort breakdown across PathForge readiness tiers (0–100).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={distributionData}
                  margin={{ top: 10, right: 20, left: -10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="band" tick={{ fontSize: 11, fill: "#334155" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Students" radius={[6, 6, 0, 0]}>
                    {distributionData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Explainable At-Risk Students Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                At-Risk Students &amp; Explainable Factors
              </CardTitle>
              <CardDescription>
                Rule-based triage: Readiness &lt; 45 or 2+ risk indicators (low
                roadmap completion, missing mock interview, prolonged inactivity).
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by name or role..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Target Role</th>
                  <th className="py-3 pr-4">Readiness</th>
                  <th className="py-3 pr-4">Top Risk Factors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {atRiskStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-slate-900">{st.name}</p>
                      <p className="text-xs text-slate-500">
                        {st.id} • {st.branch}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium text-slate-700">
                      {st.targetRole}
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge variant={st.readinessScore < 40 ? "danger" : "warning"}>
                        {st.readinessScore}/100
                      </Badge>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="flex flex-wrap gap-1.5">
                        {st.riskFactors.map((factor) => (
                          <span
                            key={factor}
                            className="inline-flex rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs text-rose-800"
                          >
                            {factor}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
                {atRiskStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-sm text-slate-500"
                    >
                      No at-risk students match your current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
