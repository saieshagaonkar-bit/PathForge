import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/lib/gemini";
import { buildFallbackQuestions } from "@/lib/mock-data";
import {
  GenerateQuestionsResponseSchema,
  ResumeProfileSchema,
} from "@/lib/schemas";

const RequestSchema = z.object({
  role: z.string().min(2),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
  profile: ResumeProfileSchema.nullable().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedInput = RequestSchema.safeParse(body);

    if (!parsedInput.success) {
      return NextResponse.json(
        { error: "Role and difficulty are required to generate interview questions." },
        { status: 400 }
      );
    }

    const { role, difficulty, profile } = parsedInput.data;

    const schemaHint = `{
  "questions": [
    {
      "id": "q1",
      "type": "Technical | Behavioral | Situational",
      "question": "string",
      "skill_focus": "string"
    }
  ]
}`;

    const profileContext = profile
      ? `Candidate background: ${profile.education}. Skills: ${profile.skills
          .map((s) => s.name)
          .join(", ")}. Projects: ${profile.projects.join("; ")}`
      : "Candidate is a college fresher / final-year student.";

    const prompt = `You are a hiring panelist conducting a structured mock interview for a "${role}" fresher position at "${difficulty}" difficulty.
${profileContext}

Generate exactly 5 realistic interview questions:
- 2 "Technical" questions
- 1 "Behavioral" question (STAR format friendly)
- 2 "Situational" / problem-solving questions

Rules:
- Return ONLY valid JSON matching:
${schemaHint}
- Use ids "q1", "q2", "q3", "q4", "q5".
- Tailor questions to ${role} and ${difficulty} level; avoid trivia and focus on practical reasoning.`;

    const result = await generateStructuredJson({
      prompt,
      schema: GenerateQuestionsResponseSchema,
      fallback: buildFallbackQuestions(role, difficulty),
      schemaHint,
    });

    return NextResponse.json({
      questions: result.data.questions,
      _meta: {
        source: result.source,
        notice: result.notice,
      },
    });
  } catch (error) {
    console.error("generate-questions error:", error);
    return NextResponse.json(
      { error: "Unable to generate interview questions right now." },
      { status: 500 }
    );
  }
}
