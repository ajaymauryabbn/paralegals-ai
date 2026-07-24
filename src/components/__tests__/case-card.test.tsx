import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CaseCard } from "@/components/case-card";
import type { CourtCase } from "@/lib/courtlistener";

// Mock Clerk's useAuth — CaseCard doesn't use it directly, but the parent page does.
// For isolated component testing, CaseCard doesn't need Clerk mock.

const mockCase: CourtCase = {
  id: 1,
  caseName: "Marbury v. Madison",
  citations: ["5 U.S. 137"],
  courtId: "scotus",
  courtCitation: "U.S. Supreme Court",
  dateFiled: "1803-02-24",
  snippet: "A landmark case establishing judicial review.",
  absoluteUrl: "/opinion/123/marbury-v-madison",
};

describe("CaseCard", () => {
  beforeEach(() => {
    vi.spyOn(globalThis, "fetch");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders case name, citation, court, and year", () => {
    render(<CaseCard courtCase={mockCase} />);
    expect(screen.getByText("Marbury v. Madison")).toBeInTheDocument();
    expect(screen.getByText("5 U.S. 137")).toBeInTheDocument();
    expect(screen.getByText("U.S. Supreme Court")).toBeInTheDocument();
    expect(screen.getByText("1803")).toBeInTheDocument();
  });

  it("renders the snippet", () => {
    render(<CaseCard courtCase={mockCase} />);
    expect(
      screen.getByText(/A landmark case establishing judicial review/)
    ).toBeInTheDocument();
  });

  it("shows Verify Citation button initially", () => {
    render(<CaseCard courtCase={mockCase} />);
    expect(
      screen.getByRole("button", { name: /verify citation/i })
    ).toBeInTheDocument();
  });

  it("calls verify API on click and shows Verified on success", async () => {
    // Use a deferred promise to control timing so we can observe the loading state
    let resolvePromise!: (v: unknown) => void;
    const deferred = new Promise((resolve) => {
      resolvePromise = resolve;
    });
    vi.mocked(fetch).mockResolvedValueOnce(
      deferred.then(() => ({
        ok: true,
        json: () => Promise.resolve({ exists: true }),
      })) as Promise<Response>
    );

    render(<CaseCard courtCase={mockCase} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /verify citation/i }));

    // Should show loading state
    expect(screen.getByText(/verifying/i)).toBeInTheDocument();

    // Resolve the deferred promise
    resolvePromise(undefined);

    // Wait for result
    await waitFor(() => {
      expect(screen.getByText("Verified")).toBeInTheDocument();
    });

    // Verify API was called correctly
    expect(fetch).toHaveBeenCalledWith("/api/research/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caseName: "Marbury v. Madison",
        citation: "5 U.S. 137",
      }),
    });
  });

  it("shows Not Found when API returns exists: false", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ exists: false }),
    } as Response);

    render(<CaseCard courtCase={mockCase} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /verify citation/i }));

    await waitFor(() => {
      expect(screen.getByText("Not Found")).toBeInTheDocument();
    });
  });

  it("shows Error on API failure", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);

    render(<CaseCard courtCase={mockCase} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /verify citation/i }));

    await waitFor(() => {
      expect(screen.getByText("Error")).toBeInTheDocument();
    });
  });

  it("shows Error on network failure", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Network error"));

    render(<CaseCard courtCase={mockCase} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /verify citation/i }));

    await waitFor(() => {
      expect(screen.getByText("Error")).toBeInTheDocument();
    });
  });
});