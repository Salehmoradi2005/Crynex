"use client";

import { Briefcase, LayoutDashboard, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/watchlist", label: "Watchlist", icon: Star },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
];

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="space-y-1">
                <Link href={'/'} onClick={onNavigate} 
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors  "bg-accent/15 font-medium text-accent" : "text-muted hover:bg-surface hover:text-foreground  `}>
            <Home className="size-4" aria-hidden />
            Home
          </Link>
      <p>Pages</p>
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? path === "/" || path.startsWith("/coins") : path.startsWith(href);
        return (
          <>
          <Link key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${active ? "bg-accent/15 font-medium text-accent" : "text-muted hover:bg-surface hover:text-foreground"}`}>
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
          </>
        );
      })}
    </nav>
  );
}
