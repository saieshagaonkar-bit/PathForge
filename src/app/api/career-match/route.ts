import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/lib/gemini";
import { FALLBACK_CAREER_MATCH } from "@/lib/mock-data";
import { CareerMatchResponseSchema, ResumeProfileSchema } from "@/lib/schemas";

const RequestSchema = z.object({
  profile: ResumeProfileSchema,
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedInput = RequestSchema.safeParse(body);

    if (!parsedInput.success) {
      return NextResponse.json(
        { error: "Valid skill profile is required before matching careers." },
        { status: 400 }
      );
    }

    const { profile } = parsedInput.data;

    const schemaHint = `{
  "roles": [
    {
      "role": "string",
      "match_percent": 0-100,
      "matched_skills": ["string"],
      "missing_skills": ["string"],
      "why_this_fits": "string",
      "avg_fresher_salary_inr": "string (e.g. ₹5.0 – ₹8.5 LPA)",
      "demand_level": "High | Medium | Emerging"
    }
  ]
}`;

    const prompt = `You are a career intelligence advisor for Indian college graduates & freshers.
Given this student's extracted resume skill profile, recommend the top 5 entry-level / fresher tech or analytics roles ranked from highest to lowest match_percent.

Rules:
- Return ONLY valid JSON matching:
${schemaHint}
- Provide exactly 5 roles suited to freshers (e.g., Frontend Developer, Data Analyst, Product Analyst, Full-Stack Developer, QA Automation Engineer, Junior ML Engineer, Cloud/DevOps Associate, etc. based on their actual skills).
- matched_skills MUST come directly from the student's skills.
- missing_skills MUST list 3-4 concrete, learnable skills needed to become job-ready for that role.
- why_this_fits must reference specific projects or skills from the profile in 1-2 crisp sentences.
- avg_fresher_salary_inr should reflect realistic Indian fresher compensation in LPA (e.g., "₹5.0 – ₹8.5 LPA").

STUDENT PROFILE:
${JSON.stringify(profile, null, 2)}`;

    const result = await generateStructuredJson({
      prompt,
      schema: CareerMatchResponseSchema,
      fallback: FALLBACK_CAREER_MATCH,
      schemaHint,
    });

    const sortedRoles = [...result.data.roles].sort(
      (a, b) => b.match_percent - a.match_percent
    );

    return NextResponse.json({
      roles: sortedRoles,
      _meta: {
        source: result.source,
        notice: result.notice,
      },
    });
  } catch (error) {
    console.error("career-match error:", error);
    return NextResponse.json(
      { error: "Unable to generate career matches right now. Please try again." },
      { status: 500 }
    );
  }
}
