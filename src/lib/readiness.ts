import type {
  CareerRole,
  PathForgeState,
  ReadinessBreakdown,
  WeeklyPlan,
} from "./schemas";

export function getTaskIdForTopic(week: number, topicIndex: number): string {
  return `w${week}-t${topicIndex}`;
}

export function getTaskIdForProject(week: number): string {
  return `w${week}-project`;
}

export function getAllRoadmapTaskIds(weeks: WeeklyPlan[]): string[] {
  const ids: string[] = [];
  for (const w of weeks) {
    w.topics.forEach((_, idx) => ids.push(getTaskIdForTopic(w.week, idx)));
    ids.push(getTaskIdForProject(w.week));
  }
  return ids;
}

export function computeEffectiveSkillMatch(
  state: Pick<PathForgeState, "profile" | "careers" | "selectedRole" | "acquiredSkills">
): number {
  const role: CareerRole | null =
    state.selectedRole ?? (state.careers.length > 0 ? state.careers[0] : null);

  if (!role) {
    if (!state.profile) return 0;
    const avgLevel =
      state.profile.skills.reduce((sum, s) => sum + s.level, 0) /
      Math.max(1, state.profile.skills.length);
    return Math.min(60, Math.round(state.profile.skills.length * 4 + avgLevel * 4));
  }

  const baseMatch = role.match_percent;
  const missing = role.missing_skills;
  if (missing.length === 0) return Math.round(baseMatch);

  const acquiredLower = new Set(state.acquiredSkills.map((s) => s.toLowerCase()));
  const recoveredCount = missing.filter((m) =>
    acquiredLower.has(m.toLowerCase())
  ).length;

  const remainingGap = Math.max(0, 100 - baseMatch);
  const bonus = (recoveredCount / missing.length) * remainingGap;
  return Math.min(100, Math.round(baseMatch + bonus));
}

export function computeRoadmapCompletion(
  weeks: WeeklyPlan[],
  completedTaskIds: string[]
): number {
  const allIds = getAllRoadmapTaskIds(weeks);
  if (allIds.length === 0) return 0;
  const completedSet = new Set(completedTaskIds);
  const doneCount = allIds.filter((id) => completedSet.has(id)).length;
  return Math.round((doneCount / allIds.length) * 100);
}

export function computeInterviewScore(
  sessions: PathForgeState["interviewSessions"]
): number {
  if (sessions.length === 0) return 0;
  const latest = sessions[sessions.length - 1];
  const best = Math.max(...sessions.map((s) => s.overallScore));
  // Blend latest and best so improvement is always reflected cleanly
  return Math.round(latest.overallScore * 0.6 + best * 0.4);
}

export function computeReadiness(state: PathForgeState): ReadinessBreakdown {
  const skillMatchRaw = computeEffectiveSkillMatch(state);
  const roadmapRaw = computeRoadmapCompletion(
    state.roadmapWeeks,
    state.completedTaskIds
  );
  const interviewRaw = computeInterviewScore(state.interviewSessions);

  const skillMatchWeighted = Math.round(skillMatchRaw * 0.4 * 10) / 10;
  const roadmapWeighted = Math.round(roadmapRaw * 0.3 * 10) / 10;
  const interviewWeighted = Math.round(interviewRaw * 0.3 * 10) / 10;

  const total = Math.min(
    100,
    Math.round(skillMatchWeighted + roadmapWeighted + interviewWeighted)
  );

  return {
    total,
    skillMatchRaw,
    roadmapRaw,
    interviewRaw,
    skillMatchWeighted,
    roadmapWeighted,
    interviewWeighted,
  };
}

/**
 * Checks whether completing a week's tasks matches any missing skills
 * from the target role (case-insensitive substring/token match).
 */
export function matchAcquiredSkillsFromWeek(
  weekPlan: WeeklyPlan,
  selectedRole: CareerRole | null,
  alreadyAcquired: string[]
): string[] {
  if (!selectedRole) return alreadyAcquired;
  const corpus = [
    weekPlan.focus,
    weekPlan.mini_project,
    ...weekPlan.topics,
    ...weekPlan.resources.map((r) => r.title),
  ]
    .join(" ")
    .toLowerCase();

  const next = new Set(alreadyAcquired);
  for (const missing of selectedRole.missing_skills) {
    const tokens = missing
      .toLowerCase()
      .split(/[\s/&,()-]+/)
      .filter((t) => t.length >= 2);
    const matched =
      corpus.includes(missing.toLowerCase()) ||
      tokens.some((tok) => corpus.includes(tok));
    if (matched) {
      next.add(missing);
    }
  }
  return Array.from(next);
}

export interface NextBestAction {
  title: string;
  description: string;
  href: string;
  cta: string;
  impactLabel: string;
}

export function getNextBestAction(
  state: PathForgeState,
  readiness: ReadinessBreakdown
): NextBestAction {
  if (!state.profile) {
    return {
      title: "Analyze your resume to build your Skill Profile",
      description:
        "Upload a PDF resume, paste text, or load the sample student resume to unlock personalized career matches.",
      href: "/",
      cta: "Analyze Resume",
      impactLabel: "+20-35 pts potential",
    };
  }
  if (!state.selectedRole) {
    return {
      title: "Choose your target fresher career role",
      description:
        "Compare your extracted skills against 5 high-demand fresher roles and lock in a target to measure skill gaps.",
      href: "/careers",
      cta: "Explore Career Matches",
      impactLabel: "Unlocks Roadmap",
    };
  }
  if (state.roadmapWeeks.length === 0) {
    return {
      title: `Generate your ${state.selectedRole.role} learning path`,
      description:
        "Turn your missing skills into a week-by-week plan using free YouTube, freeCodeCamp, and NPTEL resources.",
      href: "/roadmap",
      cta: "Build Roadmap",
      impactLabel: "Up to +30 pts",
    };
  }
  if (readiness.roadmapRaw < 50) {
    return {
      title: "Complete your next roadmap milestone",
      description: `You have completed ${readiness.roadmapRaw}% of your ${state.selectedRole.role} roadmap. Checking off tasks marks missing skills as acquired.`,
      href: "/roadmap",
      cta: "Continue Roadmap",
      impactLabel: "+Skill Match & +Roadmap",
    };
  }
  if (state.interviewSessions.length === 0) {
    return {
      title: `Take your first ${state.selectedRole.role} AI mock interview`,
      description:
        "Practice 5 technical, behavioral, and situational questions with instant scoring to unlock the final 30% of your readiness score.",
      href: "/interview",
      cta: "Start Mock Interview",
      impactLabel: "Up to +30 pts",
    };
  }
  if (readiness.interviewRaw < 75) {
    return {
      title: "Retake a mock interview at Intermediate/Advanced level",
      description: `Your interview average is ${readiness.interviewRaw}%. Reviewing model answers and retrying can boost your overall readiness.`,
      href: "/interview",
      cta: "Practice Interview",
      impactLabel: "+5-15 pts boost",
    };
  }
  return {
    title: "Finish remaining roadmap tasks to reach Peak Readiness",
    description: `You are at ${readiness.total}/100 readiness for ${state.selectedRole.role}. Complete your remaining mini-projects to stand out in placements.`,
    href: "/roadmap",
    cta: "Review Roadmap",
    impactLabel: "Final polish",
  };
}
