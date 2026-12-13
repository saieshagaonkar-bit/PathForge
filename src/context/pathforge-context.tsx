"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  computeReadiness,
  getAllRoadmapTaskIds,
  getTaskIdForProject,
  getTaskIdForTopic,
  matchAcquiredSkillsFromWeek,
} from "@/lib/readiness";
import type {
  CareerRole,
  InterviewSession,
  PathForgeState,
  ReadinessBreakdown,
  ResumeProfile,
  WeeklyPlan,
} from "@/lib/schemas";

const STORAGE_KEY = "pathforge_state_v1";

const INITIAL_STATE: PathForgeState = {
  resumeText: "",
  profile: null,
  careers: [],
  selectedRole: null,
  acquiredSkills: [],
  roadmapWeeks: [],
  roadmapConfig: {
    hoursPerWeek: 10,
    durationWeeks: 4,
  },
  completedTaskIds: [],
  interviewSessions: [],
  readinessHistory: [],
};

let cachedRaw: string | null | undefined = undefined;
let cachedState: PathForgeState = INITIAL_STATE;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeStore(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getSnapshot(): PathForgeState {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = INITIAL_STATE;
      return cachedState;
    }
    const parsed = JSON.parse(raw) as Partial<PathForgeState>;
    cachedState = {
      ...INITIAL_STATE,
      ...parsed,
      roadmapConfig: {
        ...INITIAL_STATE.roadmapConfig,
        ...(parsed.roadmapConfig ?? {}),
      },
    };
    return cachedState;
  } catch {
    cachedState = INITIAL_STATE;
    return cachedState;
  }
}

function getServerSnapshot(): PathForgeState {
  return INITIAL_STATE;
}

function writeStoreState(updater: (prev: PathForgeState) => PathForgeState) {
  const prev = getSnapshot();
  const next = updater(prev);
  cachedState = next;
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(next);
      cachedRaw = serialized;
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore quota errors
    }
  }
  emitChange();
}

const emptySubscribe = () => () => {};

interface PathForgeContextValue {
  state: PathForgeState;
  readiness: ReadinessBreakdown;
  isHydrated: boolean;
  apiNotice: string | null;
  setApiNotice: (notice: string | null) => void;
  saveProfile: (resumeText: string, profile: ResumeProfile, notice?: string) => void;
  saveCareers: (careers: CareerRole[], notice?: string) => void;
  chooseRole: (role: CareerRole) => void;
  saveRoadmap: (
    weeks: WeeklyPlan[],
    config: { hoursPerWeek: number; durationWeeks: 4 | 8 | 12 },
    notice?: string
  ) => void;
  toggleRoadmapTask: (taskId: string, weekPlan: WeeklyPlan) => void;
  addInterviewSession: (session: InterviewSession, notice?: string) => void;
  resetAll: () => void;
}

const PathForgeContext = createContext<PathForgeContextValue | undefined>(undefined);

function appendHistoryPoint(
  prevState: PathForgeState,
  nextState: PathForgeState,
  label: string,
  reason: string
): PathForgeState {
  const breakdown = computeReadiness(nextState);
  const last = prevState.readinessHistory[prevState.readinessHistory.length - 1];
  if (last && last.score === breakdown.total && last.label === label) {
    return nextState;
  }
  return {
    ...nextState,
    readinessHistory: [
      ...nextState.readinessHistory,
      {
        label,
        score: breakdown.total,
        timestamp: new Date().toISOString(),
        reason,
      },
    ],
  };
}

export function PathForgeProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeStore,
    getSnapshot,
    getServerSnapshot
  );
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  const readiness = useMemo(() => computeReadiness(state), [state]);

  const saveProfile = useCallback(
    (resumeText: string, profile: ResumeProfile, notice?: string) => {
      setApiNotice(notice ?? null);
      writeStoreState((prev) => {
        const isSameName = prev.profile?.name === profile.name;
        const base: PathForgeState = {
          ...prev,
          resumeText,
          profile,
          careers: isSameName ? prev.careers : [],
          selectedRole: isSameName ? prev.selectedRole : null,
          acquiredSkills: isSameName ? prev.acquiredSkills : [],
          roadmapWeeks: isSameName ? prev.roadmapWeeks : [],
          completedTaskIds: isSameName ? prev.completedTaskIds : [],
        };
        return appendHistoryPoint(
          prev,
          base,
          "Resume Analyzed",
          `Extracted ${profile.skills.length} skills for ${profile.name}`
        );
      });
    },
    []
  );

  const saveCareers = useCallback((careers: CareerRole[], notice?: string) => {
    setApiNotice(notice ?? null);
    writeStoreState((prev) => {
      const base: PathForgeState = {
        ...prev,
        careers,
      };
      return appendHistoryPoint(
        prev,
        base,
        "Career Matches",
        `Top match: ${careers[0]?.role ?? "N/A"} (${careers[0]?.match_percent ?? 0}%)`
      );
    });
  }, []);

  const chooseRole = useCallback((role: CareerRole) => {
    writeStoreState((prev) => {
      const switching = prev.selectedRole?.role !== role.role;
      const base: PathForgeState = {
        ...prev,
        selectedRole: role,
        acquiredSkills: switching ? [] : prev.acquiredSkills,
        roadmapWeeks: switching ? [] : prev.roadmapWeeks,
        completedTaskIds: switching ? [] : prev.completedTaskIds,
      };
      return appendHistoryPoint(
        prev,
        base,
        `Target: ${role.role}`,
        `Baseline role match ${role.match_percent}%`
      );
    });
  }, []);

  const saveRoadmap = useCallback(
    (
      weeks: WeeklyPlan[],
      config: { hoursPerWeek: number; durationWeeks: 4 | 8 | 12 },
      notice?: string
    ) => {
      setApiNotice(notice ?? null);
      writeStoreState((prev) => {
        const validIds = new Set(getAllRoadmapTaskIds(weeks));
        const keptTasks = prev.completedTaskIds.filter((id) => validIds.has(id));
        return {
          ...prev,
          roadmapWeeks: weeks,
          roadmapConfig: config,
          completedTaskIds: keptTasks,
        };
      });
    },
    []
  );

  const toggleRoadmapTask = useCallback(
    (taskId: string, weekPlan: WeeklyPlan) => {
      writeStoreState((prev) => {
        const exists = prev.completedTaskIds.includes(taskId);
        const nextCompleted = exists
          ? prev.completedTaskIds.filter((id) => id !== taskId)
          : [...prev.completedTaskIds, taskId];

        const nextSet = new Set(nextCompleted);
        const weekTaskIds = [
          ...weekPlan.topics.map((_, idx) => getTaskIdForTopic(weekPlan.week, idx)),
          getTaskIdForProject(weekPlan.week),
        ];
        const completedInWeek = weekTaskIds.filter((id) => nextSet.has(id)).length;

        let nextAcquired = prev.acquiredSkills;
        if (!exists && completedInWeek >= Math.ceil(weekTaskIds.length / 2)) {
          nextAcquired = matchAcquiredSkillsFromWeek(
            weekPlan,
            prev.selectedRole,
            prev.acquiredSkills
          );
        } else if (exists && prev.selectedRole) {
          let recomputed: string[] = [];
          for (const w of prev.roadmapWeeks) {
            const wIds = [
              ...w.topics.map((_, idx) => getTaskIdForTopic(w.week, idx)),
              getTaskIdForProject(w.week),
            ];
            const done = wIds.filter((id) => nextSet.has(id)).length;
            if (done >= Math.ceil(wIds.length / 2)) {
              recomputed = matchAcquiredSkillsFromWeek(
                w,
                prev.selectedRole,
                recomputed
              );
            }
          }
          nextAcquired = recomputed;
        }

        const base: PathForgeState = {
          ...prev,
          completedTaskIds: nextCompleted,
          acquiredSkills: nextAcquired,
        };

        return appendHistoryPoint(
          prev,
          base,
          `Week ${weekPlan.week} Progress`,
          `${nextCompleted.length} roadmap tasks completed`
        );
      });
    },
    []
  );

  const addInterviewSession = useCallback(
    (session: InterviewSession, notice?: string) => {
      if (notice) setApiNotice(notice);
      writeStoreState((prev) => {
        const base: PathForgeState = {
          ...prev,
          interviewSessions: [...prev.interviewSessions, session],
        };
        return appendHistoryPoint(
          prev,
          base,
          `Mock Interview #${prev.interviewSessions.length + 1}`,
          `${session.role} (${session.difficulty}) scored ${session.overallScore}%`
        );
      });
    },
    []
  );

  const resetAll = useCallback(() => {
    setApiNotice(null);
    cachedRaw = null;
    cachedState = INITIAL_STATE;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    emitChange();
  }, []);

  const value = useMemo(
    () => ({
      state,
      readiness,
      isHydrated,
      apiNotice,
      setApiNotice,
      saveProfile,
      saveCareers,
      chooseRole,
      saveRoadmap,
      toggleRoadmapTask,
      addInterviewSession,
      resetAll,
    }),
    [
      state,
      readiness,
      isHydrated,
      apiNotice,
      saveProfile,
      saveCareers,
      chooseRole,
      saveRoadmap,
      toggleRoadmapTask,
      addInterviewSession,
      resetAll,
    ]
  );

  return (
    <PathForgeContext.Provider value={value}>{children}</PathForgeContext.Provider>
  );
}

export function usePathForge() {
  const ctx = useContext(PathForgeContext);
  if (!ctx) {
    throw new Error("usePathForge must be used within PathForgeProvider");
  }
  return ctx;
}
