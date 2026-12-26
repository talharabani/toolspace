"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const DOCK_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Tools", href: "/tools" },
  { label: "Categories", href: "/categories" },
  { label: "Resources", href: "/resources" },
  { label: "Guides", href: "/blog" },
  { label: "About", href: "/about" },
];

export function FloatingBottomDock() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Quick floating navigation"
      className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 max-w-[94vw]"
    >
      <div className="flex items-center gap-0.5 overflow-x-auto rounded-full border border-white/15 bg-[#111111]/88 p-1.5 shadow-2xl backdrop-blur-md">
        {DOCK_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-all duration-200 ${
                isActive
                  ? "bg-white text-[#111111] shadow-xs"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
