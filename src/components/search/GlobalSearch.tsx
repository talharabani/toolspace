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
  onOpenChange?: (open: boolean) => void;
}

export function GlobalSearch({
  items,
  placeholder = "Search tools (e.g. Pinterest video, TikTok, YouTube)...",
  size = "compact",
  autoFocus = false,
  onSelect,
  onOpenChange,
}: GlobalSearchProps) {
  const router = useRouter();
  const inputId = useId();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpenState] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  function setIsOpen(next: boolean) {
    setIsOpenState(next);
    onOpenChange?.(next);
  }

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
    function handleShortcut(event: KeyboardEvent) {
      if (size === "hero" && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleShortcut);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleShortcut);
    };
  }, [size]);

  function handleFindSubmit() {
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/tools");
      return;
    }
    if (results.length > 0) {
      navigateTo(results[0].slug);
      return;
    }
    setIsOpen(false);
    router.push(`/tools?q=${encodeURIComponent(trimmed)}`);
  }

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
    <div
      ref={containerRef}
      className={`relative transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        size === "hero" && isOpen
          ? "w-full lg:w-[142%] lg:max-w-4xl -translate-y-1 z-40"
          : size === "compact" && isOpen
            ? "w-full -translate-y-0.5 z-40"
            : "w-full"
      }`}
    >
      <label htmlFor={inputId} className="sr-only">
        Search tools
      </label>
      <div
        className={`relative flex items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          size === "hero"
            ? `rounded-2xl border bg-white p-1.5 ${
                isOpen
                  ? "border-[#111111] shadow-2xl ring-1 ring-[#111111]/10"
                  : "border-[var(--border-default)] shadow-sm"
              }`
            : isOpen
              ? "rounded-xl shadow-lg ring-1 ring-[#111111]/10"
              : ""
        }`}
      >
        <Search
          className={`pointer-events-none shrink-0 text-[var(--text-muted)] ${
            size === "hero" ? "ml-3 h-5 w-5" : "absolute left-3 h-4 w-4"
          }`}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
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
          className={
            size === "hero"
              ? "h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:outline-none focus-visible:outline-none!"
              : `w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] outline-none focus:outline-none focus-visible:outline-none! ${inputHeight} pl-9 pr-8`
          }
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(-1);
            }}
            aria-label="Clear search"
            className={
              size === "hero"
                ? "mr-1.5 rounded-md p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                : "absolute right-2.5 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        {size === "hero" && (
          <div className="flex items-center gap-2 shrink-0">
            <kbd className="hidden sm:inline-flex items-center rounded-md border border-[var(--border-default)] bg-[#fafafa] px-2 py-1 font-sans text-[11px] font-medium text-[var(--text-muted)]">
              Ctrl K
            </kbd>
            <button
              type="button"
              onClick={handleFindSubmit}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#111111] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
            >
              Find a tool
            </button>
          </div>
        )}
      </div>

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Matching tools"
          className={`animate-hero-float absolute top-full z-50 mt-2 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xl ${
            size === "hero"
              ? "left-0 right-0"
              : "right-0 left-auto w-[min(92vw,420px)]"
          }`}
        >
          {results.length > 0 ? (
            <ul className="divide-y divide-[var(--border-default)] max-h-[400px] overflow-y-auto">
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
                      className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[var(--bg-accent-soft)]"
                          : "hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--accent-primary)]">
                        <ToolIcon name={item.icon} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1 flex items-center justify-between gap-2">
                        <span className="font-medium text-sm text-[var(--text-primary)] truncate">
                          {item.name}
                        </span>
                        <span className="shrink-0 text-xs text-[var(--text-muted)]">
                          {item.categoryName}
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
