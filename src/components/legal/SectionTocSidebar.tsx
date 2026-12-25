"use client";

import { useState } from "react";
import { ChevronRight, FileText } from "lucide-react";

export interface TocItem {
  id: string;
  label: string;
}

export function SectionTocSidebar({
  items,
  title = "Table of contents",
}: {
  items: TocItem[];
  title?: string;
}) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  return (
    <aside aria-label={title} className="lg:sticky lg:top-24 self-start">
      <div className="mb-3 flex items-center gap-2 px-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setActiveId(item.id)}
              className={`inline-flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-[#111111] text-white font-semibold"
                  : "text-[var(--text-secondary)] hover:bg-[#f1f1ef] hover:text-[#111111]"
              }`}
            >
              <span>{item.label}</span>
              <ChevronRight
                className={`hidden lg:block h-3.5 w-3.5 shrink-0 ${
                  isActive ? "text-white/80" : "text-[var(--text-muted)]"
                }`}
                aria-hidden="true"
              />
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
