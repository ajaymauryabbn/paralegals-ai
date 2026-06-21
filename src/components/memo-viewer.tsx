"use client";

import type { ReactNode } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

interface MemoViewerProps {
  text: string;
  streaming: boolean;
}

export function MemoViewer({ text, streaming }: MemoViewerProps) {
  if (!text && streaming) {
    return (
      <div className="rounded-xl border bg-card p-6 space-y-3">
        <Skeleton className="h-4 w-2/5" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-4/5" />
        <div className="pt-2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    );
  }

  if (!text) return null;

  return (
    <div className="rounded-xl border bg-card">
      <ScrollArea className="max-h-[520px] px-6 py-5">
        <div className="space-y-0.5 text-sm leading-relaxed">
          {text.split("\n").map((line, i) => {
            if (line.startsWith("## ")) {
              return (
                <h2
                  key={i}
                  className="text-sm font-semibold text-foreground pt-5 pb-1 first:pt-0"
                >
                  {line.slice(3)}
                </h2>
              );
            }
            if (line.startsWith("# ")) {
              return (
                <h1
                  key={i}
                  className="text-base font-bold text-foreground pt-6 pb-2"
                >
                  {line.slice(2)}
                </h1>
              );
            }
            if (!line.trim()) {
              return <div key={i} className="h-3" />;
            }
            return (
              <p key={i} className="text-muted-foreground">
                {renderInline(line)}
              </p>
            );
          })}
          {streaming && (
            <span className="animate-pulse text-primary font-mono">▌</span>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="text-foreground font-medium">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
