"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Disc3,
  Settings,
  Coins,
  Menu,
  X,
  Users,
  Banknote,
  Gamepad2,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/events", label: "Events", icon: CalendarDays },
  { href: "/dashboard/spin", label: "Spin Wheel", icon: Disc3 },
  { href: "/dashboard/pocket", label: "Pocket Coins", icon: Banknote },
  { href: "/dashboard/history", label: "Audit History", icon: History },
  { href: "/dashboard/members", label: "Members", icon: Users },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 md:hidden rounded-xl bg-zinc-800 p-2.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-full w-64 border-r border-zinc-800/50 bg-zinc-950/95 backdrop-blur-xl flex flex-col transition-transform duration-300 md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-zinc-800/50">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20">
            <Coins className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">
              TeamMint
            </h1>
            <p className="text-[11px] text-zinc-500 font-medium">
              Fund Control System
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/dashboard" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-emerald-500/10 text-emerald-400 shadow-sm shadow-emerald-500/5"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50"
                )}
              >
                <link.icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isActive ? "text-emerald-400" : "text-zinc-500"
                  )}
                />
                {link.label}
                {isActive && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-zinc-800/50">
          <div className="rounded-xl bg-zinc-900/50 border border-zinc-800/50 px-4 py-3">
            <p className="text-xs text-zinc-500 font-medium">Logged in as</p>
            <p className="text-sm text-zinc-300 font-semibold truncate">
              Alice Admin
            </p>
            <p className="text-[11px] text-emerald-500/70 font-medium">ADMIN</p>
          </div>
        </div>
      </aside>
    </>
  );
}
