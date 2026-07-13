import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Home from "@/app/page";

// Mock Clerk
vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ isSignedIn: false, userId: null }),
  SignInButton: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  UserButton: () => null,
}));

// Mock lucide-react icons (svg components in jsdom can be fussy)
vi.mock("lucide-react", () => ({
  Scale: () => <span data-testid="icon-scale" />,
  AlertCircle: () => <span data-testid="icon-alert-circle" />,
}));

describe("Home page (unauthenticated)", () => {
  it("renders the app name and tagline", () => {
    render(<Home />);
    expect(screen.getByText("Paralegals.ai")).toBeInTheDocument();
    expect(
      screen.getByText(
        /AI-powered federal case law research — verified citations, IRAC memos/
      )
    ).toBeInTheDocument();
  });

  it("shows the sign-in prompt for unauthenticated users", () => {
    render(<Home />);
    expect(
      screen.getByText("Research federal case law in seconds.")
    ).toBeInTheDocument();
    expect(
      screen.getByText((content) => content.includes("Sign in to search"))
    ).toBeInTheDocument();
  });

  it("renders feature cards (Case Search, Jurisdiction Filter, IRAC Memos)", () => {
    render(<Home />);
    expect(screen.getByText("Case Search")).toBeInTheDocument();
    expect(screen.getByText("Jurisdiction Filter")).toBeInTheDocument();
    expect(screen.getByText("IRAC Memos")).toBeInTheDocument();
  });
});