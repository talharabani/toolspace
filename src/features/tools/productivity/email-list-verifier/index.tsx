"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Download, Loader2, ShieldAlert, XCircle } from "lucide-react";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { Alert, Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";
import type { EmailVerifyItem } from "@/app/api/tools/email-verify/route";

function extractEmailsFromCsv(text: string): string[] {
  const seen = new Set<string>();
  const matches = text.match(/[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [];
  for (const m of matches) {
    seen.add(m.trim());
  }
  if (seen.size > 0) return Array.from(seen);

  // Fallback: line-by-line non-header entries so invalid strings like "bad-email" are still audited
  const lines = text
    .split(/[\r\n,;]+/)
    .map((s) => s.trim().replace(/^["']|["']$/g, ""))
    .filter((s) => s && !/^email$/i.test(s));
  return Array.from(new Set(lines));
}

function toCsvRow(cols: string[]): string {
  return cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",");
}

export default function EmailListVerifierModule() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawInput, setRawInput] = useState(
    "ali@gmail.com\nsupport@outlook.com\nbad-user@nonexistent-domain-xyz-999.com\ntest@gmial.com\ndemo@mailinator.com"
  );
  const [results, setResults] = useState<EmailVerifyItem[]>([]);
  const [smtpBlockedNotice, setSmtpBlockedNotice] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "active_mx" | "risky" | "bounce">("all");

  async function processFile(f: File) {
    setError(null);
    setResults([]);
    try {
      const content = await f.text();
      setFileName(f.name);
      setRawInput(content);
    } catch {
      setError("Could not read this CSV/text file.");
    }
  }

  async function handleVerify() {
    const emails = extractEmailsFromCsv(rawInput);
    if (emails.length === 0) {
      setError("Upload a CSV or paste at least one email address.");
      return;
    }

    setIsVerifying(true);
    setError(null);
    setResults([]);
    setSmtpBlockedNotice(false);

    const allResults: EmailVerifyItem[] = [];
    const batchSize = 35;
    let anyBlocked = false;

    try {
      for (let i = 0; i < emails.length; i += batchSize) {
        const batch = emails.slice(i, i + batchSize);
        setProgress(
          `Checking ${Math.min(i + batch.length, emails.length)} of ${emails.length} emails (DNS MX + SMTP mailbox)...`
        );
        const res = await fetch("/api/tools/email-verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ emails: batch }),
        });
        const data = (await res.json()) as {
          results?: EmailVerifyItem[];
          smtpProbeBlocked?: boolean;
          error?: string;
        };
        if (!res.ok || !data.results) {
          throw new Error(data.error || "Verification request failed.");
        }
        if (data.smtpProbeBlocked) anyBlocked = true;
        allResults.push(...data.results);
      }
      setSmtpBlockedNotice(anyBlocked);
      setResults(allResults);
      setProgress(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to verify emails.");
      setProgress(null);
    } finally {
      setIsVerifying(false);
    }
  }

  const counts = useMemo(() => {
    let active = 0;
    let risky = 0;
    let bounce = 0;
    for (const r of results) {
      if (r.status === "active_mx") active++;
      else if (r.status === "risky") risky++;
      else bounce++;
    }
    return { active, risky, bounce };
  }, [results]);

  const filtered = useMemo(
    () => (filter === "all" ? results : results.filter((r) => r.status === filter)),
    [results, filter]
  );

  function downloadCsv(subset: EmailVerifyItem[], outName: string) {
    const header = toCsvRow(["Email", "Status", "Mailbox Check", "Mail Provider", "Reason", "Typo Suggestion"]);
    const body = subset.map((r) =>
      toCsvRow([
        r.email,
        r.status === "active_mx"
          ? r.mailboxStatus === "verified"
            ? "Verified Active Mailbox"
            : "Active Domain (MX Verified)"
          : r.status === "risky"
            ? "Risky / Catch-All / Disposable"
            : "Hard Bounce / Invalid",
        r.mailboxStatus,
        r.provider,
        r.reason,
        r.suggestion || "",
      ])
    );
    const csv = [header, ...body].join("\n");
    triggerBlobDownload(new Blob([csv], { type: "text/csv;charset=utf-8" }), outName);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <FileDropzone
        accept=".csv,text/csv,.txt"
        title={
          fileName
            ? `Loaded: ${fileName}`
            : "Upload a CSV file containing email addresses, or paste emails below"
        }
        buttonLabel="Choose CSV / TXT"
        onFiles={(files) => {
          if (files[0]) void processFile(files[0]);
        }}
      />

      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Email List / CSV Content
        </label>
        <textarea
          rows={6}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="Paste CSV rows or one email per line..."
          className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={handleVerify} disabled={isVerifying || !rawInput.trim()}>
          {isVerifying && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isVerifying ? progress || "Verifying..." : "Verify Emails (DNS MX & Bounce Check)"}
        </Button>
      </div>

      {results.length > 0 && (
        <div className="space-y-4 border-t border-[var(--border-default)] pt-5">
          {/* Summary Cards */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#C5DEC9] bg-[var(--status-success-bg)] p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Active Domain (MX Verified)
              </p>
              <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">{counts.active}</p>
            </div>
            <div className="rounded-lg border border-[#E7D8B1] bg-[var(--status-warning-bg)] p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--status-warning)]">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                Risky / Disposable / Role
              </p>
              <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">{counts.risky}</p>
            </div>
            <div className="rounded-lg border border-[#E8C5C5] bg-[var(--status-error-bg)] p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--status-error)]">
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Likely Bounce / Invalid
              </p>
              <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">{counts.bounce}</p>
            </div>
          </div>

          {/* Split CSV Export Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  { id: "all", label: `All (${results.length})` },
                  { id: "active_mx", label: `Active (${counts.active})` },
                  { id: "risky", label: `Risky (${counts.risky})` },
                  { id: "bounce", label: `Bounced (${counts.bounce})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-md border px-2.5 py-1.5 font-medium cursor-pointer ${
                    filter === tab.id
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-default)] bg-[var(--bg-canvas)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                disabled={counts.active === 0}
                onClick={() =>
                  downloadCsv(
                    results.filter((r) => r.status === "active_mx"),
                    "active-emails.csv"
                  )
                }
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Active CSV
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={counts.bounce + counts.risky === 0}
                onClick={() =>
                  downloadCsv(
                    results.filter((r) => r.status !== "active_mx"),
                    "inactive-bounced-emails.csv"
                  )
                }
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Inactive / Bounced CSV
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => downloadCsv(results, "full-email-verification-report.csv")}
              >
                Full Report CSV
              </Button>
            </div>
          </div>

          {/* Results Table */}
          <div className="max-h-96 overflow-auto rounded-lg border border-[var(--border-default)]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2 font-medium">Email</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Provider</th>
                  <th className="px-3 py-2 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)]">
                {filtered.map((r, i) => (
                  <tr key={`${r.email}-${i}`}>
                    <td className="px-3 py-2 font-mono text-[var(--text-primary)]">{r.email}</td>
                    <td className="px-3 py-2 font-medium">
                      {r.status === "active_mx" ? (
                        <span className="text-[var(--status-success)]">
                          {r.mailboxStatus === "verified" ? "Verified Mailbox" : "Active MX"}
                        </span>
                      ) : r.status === "risky" ? (
                        <span className="text-[var(--status-warning)]">Risky</span>
                      ) : (
                        <span className="text-[var(--status-error)]">Bounce</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-[var(--text-secondary)]">{r.provider}</td>
                    <td className="px-3 py-2 text-[var(--text-secondary)]">
                      {r.reason}
                      {r.suggestion ? ` (Suggestion: ${r.suggestion})` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {smtpBlockedNotice && (
            <Alert variant="warning">
              Your hosting environment blocked outbound SMTP port 25, so DNS MX and provider syntax rules were verified but live mailbox handshakes could not connect from this server.
            </Alert>
          )}

          <Alert variant="info">
            Verification performs RFC &amp; provider syntax checks (including Gmail rules), typo detection, disposable &amp; role filtering, live DNS MX lookups, and live SMTP RCPT TO mailbox + catch-all verification without sending any email.
          </Alert>
        </div>
      )}
    </div>
  );
}
