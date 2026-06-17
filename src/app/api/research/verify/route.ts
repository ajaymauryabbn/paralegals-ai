import { NextRequest, NextResponse } from "next/server";
import { verifyCaseName } from "@/lib/courtlistener";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.caseName?.trim()) {
    return NextResponse.json({ error: "caseName is required" }, { status: 400 });
  }

  const exists = await verifyCaseName(body.caseName.trim());
  return NextResponse.json({ exists });
}
