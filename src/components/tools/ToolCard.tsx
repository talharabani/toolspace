import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { getCategoryById } from "@/config/categories.registry";
import type { ToolDefinition } from "@/types/tools";

interface ToolCardProps {
  tool: ToolDefinition;
  showCategory?: boolean;
}

export function ToolCard({ tool, showCategory = true }: ToolCardProps) {
  const category = getCategoryById(tool.category);

  return (
    <Link
      href={`/${tool.slug}`}
      className="group flex flex-col justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 transition-all duration-200 hover:border-[#e6d5b8] hover:bg-[#e6d5b8] hover:text-[#091224]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--accent-primary)] transition-colors group-hover:border-[#091224]/20 group-hover:bg-[#091224]/10 group-hover:text-[#091224]">
            <ToolIcon name={tool.icon} className="h-4 w-4" />
          </span>
          {showCategory && category && (
            <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)] transition-colors group-hover:bg-[#091224]/10 group-hover:text-[#091224]">
              {category.name}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[#091224]">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2 transition-colors group-hover:text-[#091224]/80">
          {tool.shortDescription}
        </p>
      </div>

      <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] transition-colors group-hover:text-[#091224]">
        <span>Open tool</span>
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
