"use client";

import { useEffect, useRef } from "react";
import { useVisitor } from "@/components/visitor/VisitorProvider";

export function ToolUsageTracker({ toolSlug }: { toolSlug: string }) {
  const { recordToolUse } = useVisitor();
  const recordedForSlug = useRef<string | null>(null);

  useEffect(() => {
    if (recordedForSlug.current === toolSlug) return;
    recordedForSlug.current = toolSlug;
    void recordToolUse(toolSlug);
  }, [toolSlug, recordToolUse]);

  return null;
}
