import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CourtCase } from "@/lib/courtlistener";
import { ExternalLink } from "lucide-react";

export function CaseCard({ courtCase }: { courtCase: CourtCase }) {
  const year = courtCase.dateFiled
    ? new Date(courtCase.dateFiled).getFullYear()
    : null;
  const citation = courtCase.citations[0];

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
      </CardContent>
    </Card>
  );
}
