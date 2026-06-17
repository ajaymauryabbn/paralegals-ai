import { NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { streamText } from "ai";
import { createDeepSeek } from "@ai-sdk/deepseek";
import type { CourtCase } from "@/lib/courtlistener";

export const maxDuration = 90;

const deepseekProvider = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

const LEGAL_MEMO_SYSTEM = `You are a legal research assistant helping solo and small-firm attorneys.

Rules you must follow:
- Write in IRAC format (Issue, Rule, Application, Conclusion) for each major point
- Use Bluebook citation format: Case Name, Volume Reporter Page (Court Year)
- ONLY cite cases that appear in the provided case list — never invent or guess citations
- If provided cases don't fully address the question, clearly state the gap
- Flag circuits with conflicting holdings when present
- Keep language precise but readable — no legalese without purpose
- 500-800 words total; use headings (##) for each section`;

function buildCaseContext(cases: CourtCase[]): string {
  return cases
    .slice(0, 6)
    .map((c) => {
      const cite = c.citations[0] ?? "citation unavailable";
      const year = c.dateFiled ? new Date(c.dateFiled).getFullYear() : "";
      const court = c.courtCitation || c.courtId;
      return [
        `**${c.caseName}**, ${cite} (${court}${year ? ` ${year}` : ""})`,
        c.snippet ? `  Excerpt: "${c.snippet.slice(0, 300)}"` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  let body: { query: string; jurisdiction: string; cases: CourtCase[] };

  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const { query, jurisdiction, cases } = body;

  if (!query?.trim()) {
    return new Response("query is required", { status: 400 });
  }

  if (!cases?.length) {
    return new Response("cases is required", { status: 400 });
  }

  const caseContext = buildCaseContext(cases);

  console.log(
    `[research/memo] query="${query.slice(0, 80)}" jurisdiction=${jurisdiction} caseCount=${cases.length}`
  );

  const result = streamText({
    model: deepseekProvider("deepseek-chat"),
    system: LEGAL_MEMO_SYSTEM,
    prompt: `## Research Question
${query}

## Jurisdiction
${jurisdiction === "all" ? "Federal (all circuits)" : jurisdiction.toUpperCase()}

## Available Cases (cite only these)

${caseContext}

Write the research memo now.`,
    onFinish({ usage, finishReason }) {
      console.log(
        `[research/memo] done — finishReason=${finishReason} tokens=${usage.totalTokens}`
      );
    },
  });

  return result.toTextStreamResponse();
}
