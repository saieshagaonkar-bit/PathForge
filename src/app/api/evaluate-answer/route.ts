import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/lib/gemini";
import { buildFallbackEvaluation } from "@/lib/mock-data";
import { AnswerEvaluationSchema } from "@/lib/schemas";

const RequestSchema = z.object({
  role: z.string().min(2),
  difficulty: z.string().default("Beginner"),
  question: z.string().min(5),
  questionType: z.string().default("Technical"),
  answer: z.string().trim().min(5, "Please type at least a short response before submitting."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedInput = RequestSchema.safeParse(body);

    if (!parsedInput.success) {
      return NextResponse.json(
        { error: parsedInput.error.issues[0]?.message ?? "Please provide an answer." },
        { status: 400 }
      );
    }

    const { role, difficulty, question, questionType, answer } = parsedInput.data;

    const schemaHint = `{
  "score_out_of_10": 0-10,
  "clarity": 0-10,
  "technical_accuracy": 0-10,
  "structure": 0-10,
  "strengths": ["string"],
  "improvements": ["string"],
  "model_answer_summary": "string"
}`;

    const prompt = `You are a fair, constructive technical interviewer evaluating a fresher candidate's answer for a "${role}" role (${difficulty} level).

Question Type: ${questionType}
Question: "${question}"
Candidate Answer: "${answer.slice(0, 4000)}"

Evaluate the response and return ONLY valid JSON matching:
${schemaHint}

Rules:
- Score fairly from 0 to 10 (integers or halves like 7.5). Very short, vague, or off-topic answers should score 2-4; clear structured answers with real examples should score 7-9.
- strengths: 1-3 specific things the candidate did well.
- improvements: 1-3 concrete, actionable suggestions.
- model_answer_summary: 2-3 sentences describing what an ideal fresher answer covers.`;

    const result = await generateStructuredJson({
      prompt,
      schema: AnswerEvaluationSchema,
      fallback: buildFallbackEvaluation(answer),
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
    console.error("evaluate-answer error:", error);
    return NextResponse.json(
      { error: "Unable to evaluate your answer right now. Please try again." },
      { status: 500 }
    );
  }
}
