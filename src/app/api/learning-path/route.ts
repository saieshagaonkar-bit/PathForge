import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/lib/gemini";
import { buildFallbackLearningPath } from "@/lib/mock-data";
import {
  CareerRoleSchema,
  LearningPathResponseSchema,
  ResumeProfileSchema,
} from "@/lib/schemas";

const RequestSchema = z.object({
  profile: ResumeProfileSchema,
  targetRole: CareerRoleSchema,
  hoursPerWeek: z.number().min(3).max(40).default(10),
  weeks: z.union([z.literal(4), z.literal(8), z.literal(12)]).default(4),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedInput = RequestSchema.safeParse(body);

    if (!parsedInput.success) {
      return NextResponse.json(
        { error: "Please select a target role and valid schedule settings." },
        { status: 400 }
      );
    }

    const { profile, targetRole, hoursPerWeek, weeks } = parsedInput.data;

    const schemaHint = `{
  "weeks": [
    {
      "week": 1,
      "focus": "string",
      "topics": ["string", "string", "string"],
      "resources": [{ "title": "string", "type": "YouTube | freeCodeCamp | Official Docs | NPTEL Course | Practice Platform", "url_hint": "https://..." }],
      "mini_project": "string",
      "estimated_hours": ${hoursPerWeek}
    }
  ]
}`;

    const prompt = `You are a practical technical mentor building a ${weeks}-week personalized learning roadmap for a college student targeting the fresher role: "${targetRole.role}".

Student's existing skills: ${profile.skills.map((s) => `${s.name} (${s.level}/5)`).join(", ")}
Missing skills to close: ${targetRole.missing_skills.join(", ")}
Weekly time budget: ${hoursPerWeek} hours/week
Total duration: ${weeks} weeks

Rules:
- Return ONLY valid JSON matching:
${schemaHint}
- Generate exactly ${weeks} sequential weeks (week 1 through week ${weeks}).
- Explicitly weave all missing skills (${targetRole.missing_skills.join(", ")}) across the early/middle weeks so the student closes every gap.
- Prefer FREE high-signal resources: YouTube, freeCodeCamp, official documentation, and NPTEL courses. Provide clean url_hint URLs (e.g., https://react.dev/learn, https://nptel.ac.in/courses, https://www.freecodecamp.org/learn).
- Give each week 3 concise actionable topics and 1 hands-on mini_project aligned with ${hoursPerWeek} estimated_hours.`;

    const fallback = buildFallbackLearningPath(
      targetRole.role,
      weeks,
      hoursPerWeek
    );

    const result = await generateStructuredJson({
      prompt,
      schema: LearningPathResponseSchema,
      fallback,
      schemaHint,
    });

    return NextResponse.json({
      weeks: result.data.weeks,
      _meta: {
        source: result.source,
        notice: result.notice,
      },
    });
  } catch (error) {
    console.error("learning-path error:", error);
    return NextResponse.json(
      { error: "Unable to build learning path right now. Please try again." },
      { status: 500 }
    );
  }
}
