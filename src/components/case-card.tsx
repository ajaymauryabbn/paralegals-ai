import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CourtCase } from "@/lib/courtlistener";
import { ExternalLink, Loader2, Check, X } from "lucide-react";

type VerifyState = "idle" | "loading" | "verified" | "not-found" | "error";

export function CaseCard({ courtCase }: { courtCase: CourtCase }) {
  const year = courtCase.dateFiled
    ? new Date(courtCase.dateFiled).getFullYear()
    : null;
  const citation = courtCase.citations[0];
  const [verifyState, setVerifyState] = useState<VerifyState>("idle");

  const handleVerify = async () => {
    setVerifyState("loading");
    try {
      const res = await fetch("/api/research/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseName: courtCase.caseName,
          citation: citation ?? "",
        }),
      });
      if (!res.ok) {
        setVerifyState("error");
        return;
      }
      const data = (await res.json()) as { exists: boolean };
      setVerifyState(data.exists ? "verified" : "not-found");
    } catch {
      setVerifyState("error");
    }
  };

  return (
    <Card className="hover:bg-card/80 transition-colors">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-medium leading-snug">
          <a
            href={`https://www.courtlistener.com${courtCase.absoluteUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline flex items-start gap-1 text-foreground"
          >
            <span>{courtCase.caseName}</span>
            <ExternalLink className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />
          </a>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {citation && (
            <Badge variant="secondary" className="font-mono text-xs">
              {citation}
            </Badge>
          )}
          <Badge variant="outline" className="text-xs">
            {courtCase.courtCitation || courtCase.courtId}
          </Badge>
          {year && (
            <Badge variant="outline" className="text-xs">
              {year}
            </Badge>
          )}
        </div>
        {courtCase.snippet && (
          <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
            {courtCase.snippet}
          </p>
        )}
        <div className="flex items-center gap-2 pt-1">
          {verifyState === "idle" && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleVerify}
              className="text-xs"
            >
              Verify Citation
            </Button>
          )}
          {verifyState === "loading" && (
            <Badge variant="outline" className="text-xs gap-1">
              <Loader2 className="h-3 w-3 animate-spin" />
              Verifying…
            </Badge>
          )}
          {verifyState === "verified" && (
            <Badge variant="default" className="text-xs gap-1">
              <Check className="h-3 w-3" />
              Verified
            </Badge>
          )}
          {verifyState === "not-found" && (
            <Badge variant="destructive" className="text-xs gap-1">
              <X className="h-3 w-3" />
              Not Found
            </Badge>
          )}
          {verifyState === "error" && (
            <Badge variant="destructive" className="text-xs gap-1">
              <X className="h-3 w-3" />
              Error
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
