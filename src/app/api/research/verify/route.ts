import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { verifyCaseName } from "@/lib/courtlistener";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.caseName?.trim()) {
    return NextResponse.json({ error: "caseName is required" }, { status: 400 });
  }

  const exists = await verifyCaseName(body.caseName.trim());
  console.log(`[research/verify] userId=${userId} caseName="${body.caseName.slice(0, 80)}" exists=${exists}`);
  return NextResponse.json({ exists });
}
