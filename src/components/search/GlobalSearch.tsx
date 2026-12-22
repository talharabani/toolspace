"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { searchTools, type SearchableToolItem } from "@/lib/utilities/search";

interface GlobalSearchProps {
  items: SearchableToolItem[];
  placeholder?: string;
  size?: "compact" | "hero";
  autoFocus?: boolean;
  onSelect?: () => void;
}

export function GlobalSearch({
  items,
  placeholder = "Search tools (e.g. Pinterest video, TikTok, YouTube)...",
  size = "compact",
  autoFocus = false,
  onSelect,
}: GlobalSearchProps) {
  const router = useRouter();
  const inputId = useId();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const results = useMemo(() => searchTools(items, query, 8), [items, query]);
  const showDropdown = isOpen && query.trim().length > 0;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function navigateTo(slug: string) {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(-1);
    onSelect?.();
    router.push(`/${slug}`);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!showDropdown) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length === 0 ? -1 : (prev + 1) % results.length
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length === 0
          ? -1
          : (prev - 1 + results.length) % results.length
      );
    } else if (event.key === "Enter") {
      if (activeIndex >= 0 && results[activeIndex]) {
        event.preventDefault();
        navigateTo(results[activeIndex].slug);
      } else if (results.length > 0) {
        event.preventDefault();
        navigateTo(results[0].slug);
      }
    } else if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  const inputHeight = size === "hero" ? "h-12 text-base" : "h-9 text-sm";

  return (
    <div ref={containerRef} className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Search tools
      </label>
      <div className="relative flex items-center">
        <Search
          className={`pointer-events-none absolute left-3 text-[var(--text-muted)] ${
            size === "hero" ? "h-5 w-5" : "h-4 w-4"
          }`}
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-activedescendant={
            activeIndex >= 0 && results[activeIndex]
              ? `${listboxId}-option-${results[activeIndex].id}`
              : undefined
          }
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none ${inputHeight} ${
            size === "hero" ? "pl-10 pr-10" : "pl-9 pr-8"
          }`}
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(-1);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Matching tools"
          className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm"
        >
          {results.length > 0 ? (
            <ul className="divide-y divide-[var(--border-default)] max-h-80 overflow-y-auto">
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={item.id}
                    id={`${listboxId}-option-${item.id}`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      onClick={() => navigateTo(item.slug)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition-colors ${
                        isActive
                          ? "bg-[var(--bg-accent-soft)]"
                          : "hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--accent-primary)]">
                        <ToolIcon name={item.icon} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-medium text-sm text-[var(--text-primary)] truncate">
                            {item.name}
                          </span>
                          <span className="shrink-0 text-xs text-[var(--text-muted)]">
                            {item.categoryName}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-xs text-[var(--text-secondary)] line-clamp-1">
                          {item.shortDescription}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-5 text-center text-sm text-[var(--text-secondary)]">
              No matching tools found for &ldquo;{query.trim()}&rdquo;.{" "}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  router.push("/tools");
                }}
                className="font-medium text-[var(--accent-primary)] underline underline-offset-4"
              >
                Browse all tools
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
