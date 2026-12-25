"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Cookie,
  Database,
  FileText,
  Globe,
  Info,
  Lock,
  Mail,
  Scale,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

const TOC_ITEMS = [
  { id: "introduction", label: "Introduction", icon: Info },
  { id: "data-collection", label: "Data Collection", icon: Database },
  { id: "types-of-data", label: "Types of Data", icon: FileText },
  { id: "use-of-data", label: "Use of Data", icon: Globe },
  { id: "cookies-ads", label: "Cookies & Advertising", icon: Cookie },
  { id: "data-deletion", label: "Third-Party & OAuth", icon: UserCheck },
  { id: "user-rights", label: "User Rights", icon: Scale },
  { id: "security-measures", label: "Security Measures", icon: Lock },
  { id: "breach-enforcement", label: "Breach & Enforcement", icon: AlertTriangle },
  { id: "contact-info", label: "Contact Information", icon: Mail },
] as const;

export function PrivacyTocSidebar() {
  const [activeId, setActiveId] = useState<string>("introduction");

  return (
    <aside aria-label="Table of contents" className="lg:sticky lg:top-24 self-start">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] mb-3 px-2">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Table of contents</span>
      </div>
      <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
        {TOC_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setActiveId(item.id)}
              className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-[#111111] text-white font-semibold"
                  : "text-[var(--text-secondary)] hover:bg-[#f1f1ef] hover:text-[#111111]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
