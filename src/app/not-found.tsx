import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
        We couldn&apos;t find that tool or page
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        The link may have moved or the tool is not currently published. Browse
        our active tools directory or return to the homepage.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          Go to Homepage
        </Link>
        <Link
          href="/tools"
          className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          Browse All Tools
        </Link>
      </div>
    </div>
  );
}
