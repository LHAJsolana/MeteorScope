"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const navigationItems = [
  { label: "Overview", href: "/", group: "Analysis" },
  { label: "Wallet Analysis", href: "/wallet", group: "Analysis" },
  { label: "Position Inspection", href: "/position", group: "Analysis" },
  { label: "Pool Explorer", href: "/pool", group: "Analysis" },
  { label: "Failed Tx Diagnostics", href: "/tx", group: "Analysis" },
  { label: "Methodology Guide", href: "/methodology", group: "Reference" },
  { label: "Status", href: "/status", group: "Reference" },
  { label: "About", href: "/about", group: "Reference" }
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav() {
  const pathname = usePathname();
  const groups = ["Analysis", "Reference"];

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group}>
          <p className="px-3 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">{group}</p>
          <div className="mt-2 grid gap-1">
            {navigationItems.filter((item) => item.group === group).map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`focus-ring rounded-md px-3 py-2 text-sm hover:bg-white/5 hover:text-white ${
                    active ? "bg-white/10 text-white" : "text-slate-300"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
