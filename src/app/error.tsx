"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Primitives";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        An unexpected error occurred while rendering this page.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Button type="button" onClick={() => reset()}>
          Try again
        </Button>
        <Link
          href="/"
          className="inline-flex items-center rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
