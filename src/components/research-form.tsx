"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { JURISDICTION_OPTIONS } from "@/lib/courtlistener";
import { Loader2, Search } from "lucide-react";

interface ResearchFormProps {
  query: string;
  jurisdiction: string;
  pending: boolean;
  onQueryChange: (v: string) => void;
  onJurisdictionChange: (v: string) => void;
  onSubmit: () => void;
}

export function ResearchForm({
  query,
  jurisdiction,
  pending,
  onQueryChange,
  onJurisdictionChange,
  onSubmit,
}: ResearchFormProps) {
  return (
    <div className="rounded-xl border bg-card p-6 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="query" className="text-sm font-medium">
          Research Question
        </Label>
        <Textarea
          id="query"
          placeholder="e.g. What elements are required to establish a hostile work environment claim under Title VII in the 9th Circuit?"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          rows={3}
          className="resize-none text-sm"
          disabled={pending}
        />
      </div>
      <div className="flex gap-3 items-end">
        <div className="space-y-2 w-56">
          <Label className="text-sm font-medium">Jurisdiction</Label>
          <Select
            value={jurisdiction}
            onValueChange={(v) => { if (v !== null) onJurisdictionChange(v); }}
          >
            <SelectTrigger className="w-full" size="default">
              <SelectValue>
                {JURISDICTION_OPTIONS.find((o) => o.value === jurisdiction)?.label ?? jurisdiction}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {JURISDICTION_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={onSubmit}
          disabled={pending || !query.trim()}
          className="gap-2 h-8"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          {pending ? "Researching…" : "Research"}
        </Button>
      </div>
    </div>
  );
}
