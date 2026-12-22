"use client";

import { useState } from "react";
import {
  ClipboardPaste,
  Download,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import type { SupportedVideoPlatform } from "@/lib/security/url-validator";
import type { DownloaderInspectionResult } from "@/types/tools";

interface VideoDownloaderClientProps {
  platform: SupportedVideoPlatform;
  toolName: string;
  placeholderUrl: string;
  supportedFormatsLabel: string;
  helperText: string;
}

export function VideoDownloaderClient({
  platform,
  toolName,
  placeholderUrl,
  supportedFormatsLabel,
  helperText,
}: VideoDownloaderClientProps) {
  const [urlInput, setUrlInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<DownloaderInspectionResult | null>(null);
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);

  async function handlePaste() {
    setClipboardNotice(null);
    if (!navigator.clipboard?.readText) {
      setClipboardNotice("Clipboard paste is unavailable in this browser. Paste manually with Ctrl+V / Cmd+V.");
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrlInput(text.trim());
        setErrorMessage(null);
      } else {
        setClipboardNotice("Your clipboard is empty.");
      }
    } catch {
      setClipboardNotice("Clipboard permission denied. Paste manually into the field.");
    }
  }

  function validateClientUrl(raw: string): string | null {
    const trimmed = raw.trim();
    if (!trimmed) {
      return "Please paste a video URL first.";
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return "URL must start with https:// or http://.";
      }
      return null;
    } catch {
      return "That does not look like a valid URL. Make sure it starts with https://.";
    }
  }

  async function inspectUrl(e?: React.FormEvent) {
    e?.preventDefault();
    setClipboardNotice(null);

    const validationError = validateClientUrl(urlInput);
    if (validationError) {
      setErrorMessage(validationError);
      setResult(null);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setResult(null);

    try {
      const response = await fetch("/api/tools/video-inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, url: urlInput.trim() }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(
          data?.error || "Unable to inspect this URL. Please check the link and retry."
        );
        return;
      }

      setResult(data as DownloaderInspectionResult);
    } catch {
      setErrorMessage(
        "Network error while inspecting the URL. Check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setUrlInput("");
    setErrorMessage(null);
    setResult(null);
    setClipboardNotice(null);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <form onSubmit={inspectUrl} noValidate className="space-y-4">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={`url-input-${platform}`}
              className="text-sm font-medium text-[var(--text-primary)]"
            >
              Paste {platform.charAt(0).toUpperCase() + platform.slice(1)} Video URL
            </label>
            <span className="text-xs text-[var(--text-muted)]">
              {supportedFormatsLabel}
            </span>
          </div>

          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <input
                id={`url-input-${platform}`}
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder={placeholderUrl}
                aria-describedby={`url-help-${platform}`}
                className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3.5 pr-20 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
              <button
                type="button"
                onClick={handlePaste}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Paste</span>
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              loading={isLoading}
              className="sm:w-auto w-full shrink-0"
            >
              {isLoading ? "Inspecting..." : "Inspect Video"}
            </Button>
          </div>

          <p
            id={`url-help-${platform}`}
            className="mt-2 text-xs text-[var(--text-secondary)]"
          >
            {helperText}
          </p>

          {clipboardNotice && (
            <p className="mt-1.5 text-xs text-[var(--status-warning)]">
              {clipboardNotice}
            </p>
          )}
        </div>
      </form>

      {/* Error State */}
      {errorMessage && (
        <div className="mt-5">
          <Alert variant="error" title="Could not process link">
            <p>{errorMessage}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => inspectUrl()}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
              >
                Clear
              </Button>
            </div>
          </Alert>
        </div>
      )}

      {/* Result State */}
      {result && (
        <div className="mt-6 space-y-4 border-t border-[var(--border-default)] pt-5">
          {(result.title || result.thumbnailUrl) && (
            <div className="flex flex-col gap-4 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center">
              {result.thumbnailUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.thumbnailUrl}
                  alt={result.title || `${toolName} preview thumbnail`}
                  className="h-24 w-36 shrink-0 rounded-md border border-[var(--border-default)] object-cover bg-[var(--bg-subtle)]"
                />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-semibold text-[var(--text-primary)] break-words">
                  {result.title}
                </p>
                {result.author && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Creator: {result.author}
                  </p>
                )}
                <p className="text-xs text-[var(--text-muted)] truncate">
                  {result.sourceUrl}
                </p>
              </div>
            </div>
          )}

          {result.status === "ready" && result.formats.length > 0 ? (
            <div className="space-y-3">
              <Alert variant="success" title="Available authorized download">
                {result.message}
              </Alert>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {result.formats.map((format) => (
                  <a
                    key={format.id}
                    href={format.url}
                    download
                    className="flex items-center justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-accent-soft)] transition-colors"
                  >
                    <span>
                      {format.label}
                      {format.quality ? ` — ${format.quality}` : ""}
                    </span>
                    <Download
                      className="h-4 w-4 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <Alert
              variant={result.status === "error" ? "error" : "info"}
              title={
                result.status === "error"
                  ? "Inspection failed"
                  : "Platform & Authorization Notice"
              }
            >
              <p>{result.message}</p>
            </Alert>
          )}

          {result.authorizedAlternatives &&
            result.authorizedAlternatives.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Authorized Options
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.authorizedAlternatives.map((alt) => (
                    <div
                      key={alt.title}
                      className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {alt.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {alt.description}
                      </p>
                      {alt.url && (
                        <a
                          href={alt.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
                        >
                          <span>Open official page</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          <div className="flex justify-end">
            <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Inspect another URL
            </Button>
          </div>
        </div>
      )}

      {/* Copyright & Authorized Use Notice */}
      <div className="mt-5 flex items-start gap-2.5 rounded-lg bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
        <ShieldCheck
          className="h-4 w-4 shrink-0 text-[var(--accent-primary)] mt-0.5"
          aria-hidden="true"
        />
        <p>
          For authorized, personal, or creator-owned content only. Toolspace does
          not bypass DRM, private-account restrictions, or platform terms.
        </p>
      </div>
    </div>
  );
}
