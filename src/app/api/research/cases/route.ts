import { NextRequest, NextResponse } from "next/server";
import { searchCases } from "@/lib/courtlistener";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.query?.trim()) {
    return NextResponse.json({ error: "query is required" }, { status: 400 });
  }

  const cases = await searchCases(
    body.query.trim(),
    body.jurisdiction ?? "all"
  );

  return NextResponse.json({ cases });
}
