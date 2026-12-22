"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

interface RedirectHop {
  hop: number;
  url: string;
  status: number;
  location?: string;
}

export default function RedirectCheckerModule() {
  const [urlInput, setUrlInput] = useState("https://github.com");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    finalUrl: string;
    totalRedirects: number;
    hops: RedirectHop[];
  } | null>(null);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/tools/redirect-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not trace redirects for this URL.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while checking redirects.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <form onSubmit={handleCheck} className="flex flex-col gap-2.5 sm:flex-row">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://example.com"
          aria-label="URL to trace redirects"
          className="h-11 flex-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3.5 text-sm"
        />
        <Button type="submit" size="lg" loading={isLoading}>
          Check Redirects
        </Button>
      </form>

      {error && <Alert variant="error">{error}</Alert>}

      {result && (
        <div className="space-y-4">
          <Alert variant="info" title={`Total redirects: ${result.totalRedirects}`}>
            Final destination: <strong className="break-all">{result.finalUrl}</strong>
          </Alert>

          <ol className="space-y-2">
            {result.hops.map((hop) => (
              <li
                key={hop.hop}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">
                    Hop #{hop.hop}
                  </span>
                  <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 font-mono font-semibold text-[var(--accent-primary)]">
                    HTTP {hop.status}
                  </span>
                </div>
                <p className="font-mono text-[var(--text-secondary)] break-all">
                  {hop.url}
                </p>
                {hop.location && (
                  <p className="flex items-center gap-1 font-mono text-[var(--text-muted)] break-all">
                    <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    Location: {hop.location}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
