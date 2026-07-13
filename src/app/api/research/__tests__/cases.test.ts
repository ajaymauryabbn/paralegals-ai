import { describe, it, expect, vi, beforeAll } from "vitest";
import { NextRequest } from "next/server";
import type { CourtCase } from "@/lib/courtlistener";

// Mock Clerk server auth
vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn(),
}));

// Mock courtlistener module
vi.mock("@/lib/courtlistener", () => ({
  searchCases: vi.fn(),
}));

const { auth } = await import("@clerk/nextjs/server");
const { searchCases } = await import("@/lib/courtlistener");

let POST: typeof import("@/app/api/research/cases/route").POST;

beforeAll(async () => {
  POST = (await import("@/app/api/research/cases/route")).POST;
});

function mockRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost/api/research/cases", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const mockAuthResult = {
  userId: "test-user",
  sessionId: "sess_test",
  sessionClaims: null,
  actor: null,
  orgId: null,
  orgRole: null,
  orgSlug: null,
  orgPermissions: null,
  has: () => false,
  debug: () => ({}),
  getToken: () => Promise.resolve(null),
};

describe("POST /api/research/cases", () => {
  it("returns 401 when user is not authenticated", async () => {
    vi.mocked(auth).mockResolvedValue({
      ...mockAuthResult,
      userId: null,
    });
    const req = mockRequest({ query: "copyright fair use", jurisdiction: "all" });
    const res = await POST(req);
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Unauthorized");
  });

  it("returns 400 when query is empty", async () => {
    vi.mocked(auth).mockResolvedValue(mockAuthResult);
    const req = mockRequest({ query: "", jurisdiction: "all" });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("query is required");
  });

  it("returns cases for a valid query", async () => {
    vi.mocked(auth).mockResolvedValue(mockAuthResult);

    const mockCase: CourtCase = {
      id: 1,
      caseName: "Test v. Example",
      citations: ["123 F.3d 456"],
      courtId: "test",
      courtCitation: "Test Cir.",
      dateFiled: "2020-01-15",
      snippet: "Test snippet",
      absoluteUrl: "http://example.com",
    };
    vi.mocked(searchCases).mockResolvedValue([mockCase]);

    const req = mockRequest({ query: "copyright fair use", jurisdiction: "all" });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.cases).toHaveLength(1);
    expect(body.cases[0].caseName).toBe("Test v. Example");
  });
});