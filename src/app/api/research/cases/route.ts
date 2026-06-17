import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { searchCases } from "@/lib/courtlistener";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.query?.trim()) {
    return NextResponse.json({ error: "query is required" }, { status: 400 });
  }

  const cases = await searchCases(
    body.query.trim(),
    body.jurisdiction ?? "all"
  );

  console.log(`[research/cases] userId=${userId} query="${body.query.slice(0, 80)}" count=${cases.length}`);
  return NextResponse.json({ cases });
}
