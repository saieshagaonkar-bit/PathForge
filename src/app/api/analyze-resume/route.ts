import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/lib/gemini";
import { FALLBACK_RESUME_PROFILE } from "@/lib/mock-data";
import { ResumeProfileSchema } from "@/lib/schemas";

const RequestSchema = z.object({
  resumeText: z.string().trim().min(20, "Please provide at least 20 characters of resume text."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedInput = RequestSchema.safeParse(body);

    if (!parsedInput.success) {
      return NextResponse.json(
        { error: parsedInput.error.issues[0]?.message ?? "Invalid resume input." },
        { status: 400 }
      );
    }

    const { resumeText } = parsedInput.data;
    const clippedText = resumeText.slice(0, 12000);

    const schemaHint = `{
  "name": "string",
  "education": "string",
  "skills": [{ "name": "string", "category": "Programming | Frontend | Backend | Data & Databases | Tools | Soft Skills", "level": 1-5 }],
  "projects": ["string"],
  "strengths": ["string"],
  "resume_feedback": [{ "issue": "string", "suggestion": "string" }]
}`;

    const prompt = `You are an expert technical career counselor analyzing a college student or fresher resume.
Extract a structured skill profile and actionable resume feedback from the resume below.
Rules:
- Return ONLY valid JSON matching this exact structure:
${schemaHint}
- Extract 6 to 15 concrete skills with honest proficiency level integers from 1 (basic/listed) to 5 (deeply demonstrated across projects/internships).
- Provide 3 to 5 concise strengths and 3 to 4 specific, actionable resume_feedback items.
- Do not invent skills or experience not present in the resume.

RESUME TEXT:
"""
${clippedText}
"""`;

    const result = await generateStructuredJson({
      prompt,
      schema: ResumeProfileSchema,
      fallback: FALLBACK_RESUME_PROFILE,
      schemaHint,
    });

    return NextResponse.json({
      ...result.data,
      _meta: {
        source: result.source,
        notice: result.notice,
      },
    });
  } catch (error) {
    console.error("analyze-resume error:", error);
    return NextResponse.json(
      { error: "Unable to process resume right now. Please check your text and try again." },
      { status: 500 }
    );
  }
}
