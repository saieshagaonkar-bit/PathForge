import { z } from "zod";

export const SkillSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  level: z.number().int().min(1).max(5),
});

export const ResumeFeedbackSchema = z.object({
  issue: z.string().min(1),
  suggestion: z.string().min(1),
});

export const ResumeProfileSchema = z.object({
  name: z.string().min(1),
  education: z.string().min(1),
  skills: z.array(SkillSchema).min(1),
  projects: z.array(z.string()),
  strengths: z.array(z.string()),
  resume_feedback: z.array(ResumeFeedbackSchema),
});

export const CareerRoleSchema = z.object({
  role: z.string().min(1),
  match_percent: z.number().min(0).max(100),
  matched_skills: z.array(z.string()),
  missing_skills: z.array(z.string()),
  why_this_fits: z.string().min(1),
  avg_fresher_salary_inr: z.string().min(1),
  demand_level: z.string().min(1),
});

export const CareerMatchResponseSchema = z.object({
  roles: z.array(CareerRoleSchema).min(1),
});

export const LearningResourceSchema = z.object({
  title: z.string().min(1),
  type: z.string().min(1),
  url_hint: z.string().min(1),
});

export const WeeklyPlanSchema = z.object({
  week: z.number().int().min(1),
  focus: z.string().min(1),
  topics: z.array(z.string()).min(1),
  resources: z.array(LearningResourceSchema).min(1),
  mini_project: z.string().min(1),
  estimated_hours: z.number().min(1),
});

export const LearningPathResponseSchema = z.object({
  weeks: z.array(WeeklyPlanSchema).min(1),
});

export const InterviewQuestionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["Technical", "Behavioral", "Situational"]),
  question: z.string().min(1),
  skill_focus: z.string().min(1),
});

export const GenerateQuestionsResponseSchema = z.object({
  questions: z.array(InterviewQuestionSchema).length(5),
});

export const AnswerEvaluationSchema = z.object({
  score_out_of_10: z.number().min(0).max(10),
  clarity: z.number().min(0).max(10),
  technical_accuracy: z.number().min(0).max(10),
  structure: z.number().min(0).max(10),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  model_answer_summary: z.string().min(1),
});

export type Skill = z.infer<typeof SkillSchema>;
export type ResumeFeedback = z.infer<typeof ResumeFeedbackSchema>;
export type ResumeProfile = z.infer<typeof ResumeProfileSchema>;
export type CareerRole = z.infer<typeof CareerRoleSchema>;
export type CareerMatchResponse = z.infer<typeof CareerMatchResponseSchema>;
export type LearningResource = z.infer<typeof LearningResourceSchema>;
export type WeeklyPlan = z.infer<typeof WeeklyPlanSchema>;
export type LearningPathResponse = z.infer<typeof LearningPathResponseSchema>;
export type InterviewQuestion = z.infer<typeof InterviewQuestionSchema>;
export type GenerateQuestionsResponse = z.infer<typeof GenerateQuestionsResponseSchema>;
export type AnswerEvaluation = z.infer<typeof AnswerEvaluationSchema>;

export interface InterviewAnswerRecord {
  questionId: string;
  questionType: "Technical" | "Behavioral" | "Situational";
  question: string;
  answer: string;
  evaluation: AnswerEvaluation;
}

export interface InterviewSession {
  id: string;
  role: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  completedAt: string;
  overallScore: number; // 0-100
  dimensions: {
    clarity: number; // 0-10
    technical_accuracy: number; // 0-10
    structure: number; // 0-10
    confidence_depth: number; // 0-10 derived
    role_relevance: number; // 0-10 derived
  };
  records: InterviewAnswerRecord[];
}

export interface ReadinessPoint {
  label: string;
  score: number;
  timestamp: string;
  reason: string;
}

export interface ReadinessBreakdown {
  total: number; // 0-100
  skillMatchRaw: number; // 0-100
  roadmapRaw: number; // 0-100
  interviewRaw: number; // 0-100
  skillMatchWeighted: number; // 0-40
  roadmapWeighted: number; // 0-30
  interviewWeighted: number; // 0-30
}

export interface PathForgeState {
  resumeText: string;
  profile: ResumeProfile | null;
  careers: CareerRole[];
  selectedRole: CareerRole | null;
  acquiredSkills: string[];
  roadmapWeeks: WeeklyPlan[];
  roadmapConfig: {
    hoursPerWeek: number;
    durationWeeks: 4 | 8 | 12;
  };
  completedTaskIds: string[];
  interviewSessions: InterviewSession[];
  readinessHistory: ReadinessPoint[];
}
