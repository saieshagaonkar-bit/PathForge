"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Lightbulb,
  MessageSquareCode,
  Play,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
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
import type {
  AnswerEvaluation,
  InterviewAnswerRecord,
  InterviewQuestion,
  InterviewSession,
} from "@/lib/schemas";
import { cn } from "@/lib/utils";

const DEFAULT_ROLES = [
  "Frontend Developer",
  "Data Analyst",
  "Product Analyst",
  "QA Automation Engineer",
  "Junior ML Engineer",
];

type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export default function InterviewPage() {
  const { state, isHydrated, addInterviewSession, setApiNotice } =
    usePathForge();

  const roleOptions = useMemo(() => {
    const set = new Set<string>();
    if (state.selectedRole) set.add(state.selectedRole.role);
    for (const c of state.careers) set.add(c.role);
    for (const d of DEFAULT_ROLES) set.add(d);
    return Array.from(set);
  }, [state.selectedRole, state.careers]);

  const [role, setRole] = useState<string>(
    state.selectedRole?.role || DEFAULT_ROLES[0]
  );
  const [difficulty, setDifficulty] = useState<Difficulty>("Beginner");

  const [phase, setPhase] = useState<"setup" | "active" | "summary">("setup");
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [currentEval, setCurrentEval] = useState<AnswerEvaluation | null>(null);
  const [records, setRecords] = useState<InterviewAnswerRecord[]>([]);
  const [completedSession, setCompletedSession] =
    useState<InterviewSession | null>(null);

  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startInterview() {
    setError(null);
    setLoadingQuestions(true);
    try {
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          difficulty,
          profile: state.profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to generate interview questions.");
      }
      if (data._meta?.notice) setApiNotice(data._meta.notice);
      setQuestions(data.questions);
      setCurrentIdx(0);
      setAnswerText("");
      setCurrentEval(null);
      setRecords([]);
      setCompletedSession(null);
      setPhase("active");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not start mock interview."
      );
    } finally {
      setLoadingQuestions(false);
    }
  }

  async function submitAnswer() {
    const q = questions[currentIdx];
    if (!q) return;
    setError(null);
    if (answerText.trim().length < 5) {
      setError("Please write at least a brief response before submitting.");
      return;
    }

    setEvaluating(true);
    try {
      const res = await fetch("/api/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          difficulty,
          question: q.question,
          questionType: q.type,
          answer: answerText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to evaluate answer.");
      }

      const { _meta, ...evalData } = data as AnswerEvaluation & {
        _meta?: { notice?: string };
      };
      if (_meta?.notice) setApiNotice(_meta.notice);
      setCurrentEval(evalData);
      setRecords((prev) => [
        ...prev,
        {
          questionId: q.id,
          questionType: q.type,
          question: q.question,
          answer: answerText.trim(),
          evaluation: evalData,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not evaluate your answer."
      );
    } finally {
      setEvaluating(false);
    }
  }

  function advanceOrFinish() {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setAnswerText("");
      setCurrentEval(null);
      setError(null);
      return;
    }

    // Finalize session & raise readiness score
    const count = Math.max(1, records.length);
    const avg = (fn: (r: InterviewAnswerRecord) => number) =>
      Math.round(
        (records.reduce((s, r) => s + fn(r), 0) / count) * 10
      ) / 10;

    const avgScore10 = avg((r) => r.evaluation.score_out_of_10);
    const clarity = avg((r) => r.evaluation.clarity);
    const technical = avg((r) => r.evaluation.technical_accuracy);
    const structure = avg((r) => r.evaluation.structure);
    const depth = Math.round(((technical + avgScore10) / 2) * 10) / 10;
    const relevance = Math.round(((clarity + technical + structure) / 3) * 10) / 10;

    const session: InterviewSession = {
      id: `int-${Date.now()}`,
      role,
      difficulty,
      completedAt: new Date().toISOString(),
      overallScore: Math.round(avgScore10 * 10),
      dimensions: {
        clarity,
        technical_accuracy: technical,
        structure,
        confidence_depth: depth,
        role_relevance: relevance,
      },
      records,
    };

    addInterviewSession(session);
    setCompletedSession(session);
    setPhase("summary");
  }

  if (!isHydrated) {
    return <Skeleton className="h-64 w-full" />;
  }

  const currentQuestion = questions[currentIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            AI Mock Interview Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            5 targeted questions evaluated in real time. Completing a session updates
            30% of your Career Readiness Score.
          </p>
        </div>
        {state.interviewSessions.length > 0 && phase === "setup" && (
          <Badge variant="default">
            <Award className="h-3.5 w-3.5" />
            {state.interviewSessions.length} session
            {state.interviewSessions.length > 1 ? "s" : ""} completed
          </Badge>
        )}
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

      {/* SETUP PHASE */}
      {phase === "setup" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquareCode className="h-5 w-5 text-teal-600" />
                Configure Interview Session
              </CardTitle>
              <CardDescription>
                Mix of Technical, Behavioral, and Situational questions tailored to
                fresher interviews.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="interview-role"
                  className="block text-sm font-medium text-slate-700"
                >
                  Target Role
                </label>
                <select
                  id="interview-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  {roleOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-slate-700">
                  Difficulty Level
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(["Beginner", "Intermediate", "Advanced"] as const).map(
                    (lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficulty(lvl)}
                        className={cn(
                          "rounded-lg border py-2.5 text-sm font-medium transition-colors cursor-pointer",
                          difficulty === lvl
                            ? "border-teal-600 bg-teal-50 text-teal-800"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        {lvl}
                      </button>
                    )
                  )}
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                disabled={loadingQuestions}
                onClick={startInterview}
              >
                <Play className="h-4 w-4" />
                {loadingQuestions
                  ? "Preparing 5 Questions..."
                  : "Start 5-Question Interview"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">How Scoring Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs leading-relaxed text-slate-600">
              <p>
                Each response is scored out of 10 across{" "}
                <strong className="text-slate-900">Clarity</strong>,{" "}
                <strong className="text-slate-900">Technical Accuracy</strong>, and{" "}
                <strong className="text-slate-900">Structure</strong>.
              </p>
              <p>
                Tip: For behavioral questions, use{" "}
                <strong className="text-slate-900">STAR</strong> (Situation, Task,
                Action, Result). For technical ones, state the concept, walk through an
                example, and call out edge cases.
              </p>
              {state.interviewSessions.length > 0 && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="font-semibold text-slate-900">Latest Session</p>
                  <p className="mt-0.5">
                    {
                      state.interviewSessions[state.interviewSessions.length - 1]
                        .role
                    }{" "}
                    —{" "}
                    <span className="font-semibold text-teal-700">
                      {
                        state.interviewSessions[
                          state.interviewSessions.length - 1
                        ].overallScore
                      }
                      %
                    </span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ACTIVE INTERVIEW PHASE */}
      {phase === "active" && currentQuestion && (
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span>
                {role} • {difficulty}
              </span>
            </div>
            <Progress value={((currentIdx + (currentEval ? 1 : 0)) / questions.length) * 100} />
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    currentQuestion.type === "Technical"
                      ? "navy"
                      : currentQuestion.type === "Behavioral"
                      ? "default"
                      : "secondary"
                  }
                >
                  {currentQuestion.type}
                </Badge>
                <Badge variant="secondary">
                  Focus: {currentQuestion.skill_focus}
                </Badge>
              </div>
              <CardTitle className="mt-2 text-lg leading-snug">
                {currentQuestion.question}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <textarea
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                disabled={evaluating || currentEval !== null}
                rows={6}
                placeholder="Type your response here as if speaking to an interviewer..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 disabled:bg-slate-50"
              />

              {!currentEval && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    Aim for 3–6 focused sentences with a concrete example.
                  </span>
                  <Button
                    type="button"
                    disabled={evaluating || answerText.trim().length < 5}
                    onClick={submitAnswer}
                  >
                    <Send className="h-4 w-4" />
                    {evaluating ? "Evaluating..." : "Submit Answer"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {evaluating && (
            <Card>
              <CardContent className="p-6 space-y-3">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          )}

          {currentEval && (
            <Card className="border-teal-200 bg-teal-50/20">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="h-4 w-4 text-teal-600" />
                    AI Evaluation Feedback
                  </CardTitle>
                  <Badge variant="navy" className="text-sm px-3 py-1">
                    {currentEval.score_out_of_10} / 10
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-slate-200 bg-white p-3 text-center">
                    <p className="text-[11px] font-medium text-slate-500">Clarity</p>
                    <p className="mt-0.5 text-lg font-bold text-slate-900">
                      {currentEval.clarity}/10
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3 text-center">
                    <p className="text-[11px] font-medium text-slate-500">
                      Technical Accuracy
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-slate-900">
                      {currentEval.technical_accuracy}/10
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3 text-center">
                    <p className="text-[11px] font-medium text-slate-500">
                      Structure
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-slate-900">
                      {currentEval.structure}/10
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-emerald-200 bg-white p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                      Strengths
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {currentEval.strengths.map((s, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-amber-200 bg-white p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                      Improvements
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {currentEval.improvements.map((imp, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-600 mt-0.5" />
                          <span>{imp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">
                    Model Answer Summary:{" "}
                  </span>
                  {currentEval.model_answer_summary}
                </div>

                <div className="flex justify-end">
                  <Button type="button" variant="navy" onClick={advanceOrFinish}>
                    {currentIdx + 1 < questions.length
                      ? "Next Question"
                      : "Finish & View Summary"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* SUMMARY PHASE */}
      {phase === "summary" && completedSession && (
        <div className="space-y-6">
          <Card className="border-teal-300 bg-gradient-to-br from-[#0B192C] to-[#113148] text-white">
            <CardContent className="p-6 sm:p-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <Badge className="bg-teal-400/20 text-teal-200 border-teal-400/30">
                  Session Complete • Readiness Updated
                </Badge>
                <h2 className="text-2xl font-bold">
                  {completedSession.role} ({completedSession.difficulty})
                </h2>
                <p className="text-sm text-slate-300">
                  Your performance across 5 questions has been recorded to your Career
                  Readiness Score.
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-xs uppercase tracking-wider text-teal-200">
                  Overall Score
                </p>
                <p className="text-4xl font-extrabold text-teal-300">
                  {completedSession.overallScore}%
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Radar Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Competency Radar</CardTitle>
                <CardDescription>
                  Average scores (0–10) across evaluation dimensions.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart
                      data={[
                        {
                          dimension: "Clarity",
                          score: completedSession.dimensions.clarity,
                        },
                        {
                          dimension: "Technical",
                          score: completedSession.dimensions.technical_accuracy,
                        },
                        {
                          dimension: "Structure",
                          score: completedSession.dimensions.structure,
                        },
                        {
                          dimension: "Depth",
                          score: completedSession.dimensions.confidence_depth,
                        },
                        {
                          dimension: "Role Fit",
                          score: completedSession.dimensions.role_relevance,
                        },
                      ]}
                    >
                      <PolarGrid stroke="#cbd5e1" />
                      <PolarAngleAxis
                        dataKey="dimension"
                        tick={{ fill: "#334155", fontSize: 12 }}
                      />
                      <PolarRadiusAxis
                        angle={90}
                        domain={[0, 10]}
                        tick={{ fontSize: 10, fill: "#64748b" }}
                      />
                      <Radar
                        name="Score"
                        dataKey="score"
                        stroke="#0d9488"
                        fill="#14b8a6"
                        fillOpacity={0.35}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Question Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Question-by-Question Breakdown</CardTitle>
                <CardDescription>
                  Review scores and jump to your Readiness Dashboard.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {completedSession.records.map((rec, idx) => (
                  <div
                    key={rec.questionId}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                        Q{idx + 1} • {rec.questionType}
                      </span>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-800">
                        {rec.question}
                      </p>
                    </div>
                    <Badge variant="navy" className="shrink-0">
                      {rec.evaluation.score_out_of_10}/10
                    </Badge>
                  </div>
                ))}

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link href="/dashboard">
                    <Button variant="navy">
                      View Readiness Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setPhase("setup")}
                  >
                    <RotateCcw className="h-4 w-4" />
                    New Session
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
