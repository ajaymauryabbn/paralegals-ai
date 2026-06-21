"use client";

import { useState, useTransition, useCallback } from "react";
import { useAuth, SignInButton, UserButton } from "@clerk/nextjs";
import { ResearchForm } from "./research-form";
import { CaseCard } from "./case-card";
import { MemoViewer } from "./memo-viewer";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { CourtCase } from "@/lib/courtlistener";
import { AlertCircle, Scale } from "lucide-react";

type Phase = "idle" | "cases" | "memo" | "done";

export function ResearchPage() {
  const { isSignedIn } = useAuth();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [jurisdiction, setJurisdiction] = useState("all");
  const [phase, setPhase] = useState<Phase>("idle");
  const [cases, setCases] = useState<CourtCase[]>([]);
  const [memo, setMemo] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = useCallback(() => {
    if (!query.trim()) return;
    if (!isSignedIn) return;

    startTransition(async () => {
      setCases([]);
      setMemo("");
      setError("");
      setPhase("cases");

      try {
        const casesRes = await fetch("/api/research/cases", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, jurisdiction }),
        });

        if (!casesRes.ok) throw new Error(`Case search failed (${casesRes.status})`);

        const { cases: found } = (await casesRes.json()) as { cases: CourtCase[] };
        setCases(found);

        if (!found.length) {
          setPhase("done");
          return;
        }

        setPhase("memo");

        const memoRes = await fetch("/api/research/memo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, jurisdiction, cases: found }),
        });

        if (!memoRes.ok) throw new Error(`Memo generation failed (${memoRes.status})`);
        if (!memoRes.body) throw new Error("No response stream");

        const reader = memoRes.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setMemo(accumulated);
        }

        setPhase("done");
      } catch (err) {
        setMemo("");
        setError(err instanceof Error ? err.message : "Research failed. Please try again.");
        setPhase("idle");
      }
    });
  }, [query, jurisdiction]);

  const showCaseSkeletons = phase === "cases";
  const showMemo = memo || phase === "memo";

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto max-w-4xl px-6 pt-12">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <Scale className="h-5 w-5 text-muted-foreground" />
              <h1 className="text-2xl font-semibold tracking-tight">Paralegals.ai</h1>
              <Badge variant="secondary" className="text-xs">Beta</Badge>
            </div>
            <p className="text-sm text-muted-foreground pl-7">
              AI-powered federal case law research — verified citations, IRAC memos.
            </p>
          </div>
          <div className="shrink-0 pt-0.5">
            {isSignedIn ? (
              <UserButton />
            ) : (
              <SignInButton mode="modal">
                <Button variant="outline">Sign in</Button>
              </SignInButton>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 pb-12 pt-8 space-y-8">
        {/* Auth gate */}
        {!isSignedIn && (
          <div className="rounded-xl border bg-card p-8 space-y-6">
            <div className="space-y-2">
              <p className="text-base font-medium text-foreground">Research federal case law in seconds.</p>
              <p className="text-sm text-muted-foreground">Sign in to search precedential cases, filter by jurisdiction, and generate IRAC-formatted memos with verified citations.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-muted-foreground">
              <div className="space-y-1">
                <p className="font-medium text-foreground">Case Search</p>
                <p>Searches CourtListener&apos;s database of precedential federal opinions.</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-foreground">Jurisdiction Filter</p>
                <p>Scope to a circuit, district court, or all federal courts.</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-foreground">IRAC Memos</p>
                <p>AI-drafted memos with citations you can verify and cite.</p>
              </div>
            </div>
            <SignInButton mode="modal">
              <Button>Sign in to get started</Button>
            </SignInButton>
          </div>
        )}

        {/* Form — only shown when signed in */}
        {isSignedIn && (
          <ResearchForm
            query={query}
            jurisdiction={jurisdiction}
            pending={isPending}
            onQueryChange={setQuery}
            onJurisdictionChange={setJurisdiction}
            onSubmit={handleSubmit}
          />
        )}

        {/* Error */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Cases */}
        {(cases.length > 0 || showCaseSkeletons) && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Relevant Cases</span>
              {cases.length > 0 && (
                <Badge variant="outline" className="text-xs">
                  {cases.length} found
                </Badge>
              )}
            </div>
            {showCaseSkeletons ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="rounded-xl border bg-card p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-4/5" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {cases.map((c) => (
                  <CaseCard key={c.id} courtCase={c} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* No results */}
        {phase === "done" && cases.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">
            No precedential cases found. Try broadening your query or selecting a different jurisdiction.
          </p>
        )}

        {/* Memo */}
        {showMemo && (
          <>
            <Separator />
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Research Memo</span>
                {phase === "memo" && (
                  <Badge variant="secondary" className="text-xs animate-pulse">
                    Generating…
                  </Badge>
                )}
                {phase === "done" && memo && (
                  <Badge variant="outline" className="text-xs">
                    Complete
                  </Badge>
                )}
              </div>
              <MemoViewer text={memo} streaming={phase === "memo"} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
