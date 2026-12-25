import Link from "next/link";
import { AlertCircle, CheckCircle2, ChevronRight, Info, Loader2, AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary:
      "border border-[#e6d5b8] bg-[#e6d5b8] text-[#091224] hover:bg-[#d8c29d] hover:border-[#d8c29d]",
    secondary:
      "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[#e6d5b8] hover:bg-[#e6d5b8] hover:text-[#091224]",
    ghost:
      "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]",
  };
  const sizes = {
    sm: "h-9 px-3 text-sm",
    md: "h-10 px-4 text-sm",
    lg: "h-11 px-5 text-base",
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

interface AlertProps {
  variant?: "info" | "success" | "warning" | "error";
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Alert({
  variant = "info",
  title,
  children,
  className = "",
}: AlertProps) {
  const styles = {
    info: {
      container:
        "bg-[var(--status-info-bg)] border-[#CBD9E6] text-[var(--text-primary)]",
      icon: <Info className="h-5 w-5 text-[var(--status-info)] shrink-0" aria-hidden="true" />,
    },
    success: {
      container:
        "bg-[var(--status-success-bg)] border-[#C5DEC9] text-[var(--text-primary)]",
      icon: <CheckCircle2 className="h-5 w-5 text-[var(--status-success)] shrink-0" aria-hidden="true" />,
    },
    warning: {
      container:
        "bg-[var(--status-warning-bg)] border-[#E7D8B1] text-[var(--text-primary)]",
      icon: <AlertTriangle className="h-5 w-5 text-[var(--status-warning)] shrink-0" aria-hidden="true" />,
    },
    error: {
      container:
        "bg-[var(--status-error-bg)] border-[#E8C5C5] text-[var(--text-primary)]",
      icon: <AlertCircle className="h-5 w-5 text-[var(--status-error)] shrink-0" aria-hidden="true" />,
    },
  };

  const current = styles[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${current.container} ${className}`}
    >
      {current.icon}
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-semibold text-[var(--text-primary)]">{title}</p>}
        <div className="text-[var(--text-secondary)] leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--text-secondary)]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              )}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="hover:text-[var(--text-primary)] hover:underline underline-offset-4 transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "font-medium text-[var(--text-primary)]" : ""}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
      <p className="text-base font-semibold text-[var(--text-primary)]">{title}</p>
      <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-md mx-auto">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
