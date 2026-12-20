"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpenCheck,
  Timer,
  BarChart3,
  FileArchive,
  Menu,
  X,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import type { User } from "@/types";

interface AppShellProps {
  user: User;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/practice", label: "Practice", icon: BookOpenCheck },
  { href: "/mock-test", label: "Mock Tests", icon: Timer },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/archive", label: "PYQ Archive", icon: FileArchive },
];

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 pt-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto rounded-2xl bg-white/85 backdrop-blur-md border border-white/90 shadow-[0_8px_30px_rgb(20,20,31,0.05)] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-[#14141F] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <Sparkles className="w-4 h-4 text-[#FF8659]" />
              </div>
              <div className="font-extrabold text-[#14141F] tracking-tight text-sm sm:text-base">
                JEE<span className="gradient-text-brand">Prep</span>
              </div>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? "bg-[#14141F] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#14141F] hover:bg-rose-50/70"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50/60 border border-rose-100 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-[#14141F]">{user.name}</span>
              <span className="text-slate-500">· {user.target_exam}</span>
            </div>
            <Link
              href="/practice"
              className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700"
              title="Quick Practice"
            >
              <UserIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden mt-2 max-w-7xl mx-auto rounded-2xl border border-slate-200 bg-white/95 backdrop-blur p-3 space-y-1 shadow-lg">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                    active
                      ? "bg-[#14141F] text-white"
                      : "text-slate-600 hover:bg-rose-50/70"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
