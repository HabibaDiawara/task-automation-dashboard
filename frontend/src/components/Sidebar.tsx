"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Workflow,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { ar } from "@/lib/i18n";

const navItems = [
  { href: "/", label: ar.nav.dashboard, icon: LayoutDashboard },
  { href: "/tasks", label: ar.nav.tasks, icon: ListTodo },
  { href: "/schedules", label: ar.nav.schedules, icon: CalendarClock },
  { href: "/automation", label: ar.nav.automation, icon: Workflow },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="flex h-screen w-64 flex-col border-e border-slate-200 bg-slate-950 text-white">
      <div className="border-b border-white/10 px-6 py-5">
        <p className="text-xs font-semibold tracking-widest text-indigo-300">
          {ar.appName}
        </p>
        <h1 className="mt-1 text-lg font-bold">{ar.appSubtitle}</h1>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 rounded-xl bg-white/5 px-3 py-2">
          <p className="text-sm font-medium">{user?.name}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          {ar.nav.signOut}
        </button>
      </div>
    </aside>
  );
}
