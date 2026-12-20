"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import { logoutAction } from "@/lib/auth-actions";
import { markNotificationsReadAction } from "@/lib/notify-actions";
import { cn, initials } from "@/lib/utils";
import { Avatar, Button } from "@/components/ui";

export type NavItem = { href: string; label: string; icon: ReactNode };

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 shadow-sm">
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden>
          <path d="M8 8.5 24 16 8 23.5V8.5Z" fill="white" />
          <path d="M8 8.5 24 16 8 16V8.5Z" fill="#BAE6FD" />
        </svg>
      </span>
      {!compact ? (
        <span className="text-lg font-semibold tracking-tight text-slate-900">
          Spotlight<span className="text-blue-700">Local</span>
        </span>
      ) : null}
    </Link>
  );
}

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/#features", label: "Features" },
    { href: "/pricing", label: "Pricing" },
    { href: "/about", label: "About" },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition hover:text-blue-700"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login">
            <Button variant="ghost">Log in</Button>
          </Link>
          <Link href="/register">
            <Button>Get started</Button>
          </Link>
        </div>
        <button
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open ? (
        <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 flex gap-2">
            <Link href="/login" className="flex-1">
              <Button variant="outline" className="w-full">
                Log in
              </Button>
            </Link>
            <Link href="/register" className="flex-1">
              <Button className="w-full">Get started</Button>
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-white">
            <Logo compact />
            <span className="font-semibold">SpotlightLocal</span>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            Your local creator marketplace. Affordable, high-trust marketing for neighborhood businesses.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">Platform</h4>
          <div className="mt-3 space-y-2 text-sm">
            <Link href="/#features" className="block hover:text-white">Features</Link>
            <Link href="/pricing" className="block hover:text-white">Pricing</Link>
            <Link href="/register" className="block hover:text-white">Join as creator</Link>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">Company</h4>
          <div className="mt-3 space-y-2 text-sm">
            <Link href="/about" className="block hover:text-white">About us</Link>
            <Link href="/login" className="block hover:text-white">Client login</Link>
            <Link href="/login" className="block hover:text-white">Creator login</Link>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">Demo access</h4>
          <p className="mt-3 text-sm text-slate-400">
            Use the one-click demo buttons on the login page. Password for all demo accounts: password123.
          </p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} SpotlightLocal. Mock payments and demo AI are clearly labelled in-product.
      </div>
    </footer>
  );
}

export function DashboardFrame({
  user,
  navItems,
  children,
  notifications = [],
}: {
  user: { name: string; email: string; role: string };
  navItems: NavItem[];
  children: ReactNode;
  notifications?: Array<{ id: string; title: string; body: string; read: boolean; href: string | null }>;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const unread = notifications.filter((item) => !item.read).length;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-slate-200 px-5">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== `/${user.role.toLowerCase()}` && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <span className={active ? "text-blue-700" : "text-slate-400"}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 p-4">
        <div className="rounded-xl bg-gradient-to-br from-blue-700 to-slate-900 p-4 text-white">
          <Sparkles className="h-5 w-5 text-sky-300" />
          <p className="mt-2 text-sm font-semibold">Grow locally</p>
          <p className="mt-1 text-xs text-blue-100">
            Connect with trusted creators within 5 km of your business.
          </p>
        </div>n      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white lg:block">
        {sidebar}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">{sidebar}</aside>
        </div>
      ) : null}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 text-sm text-slate-500 sm:flex">
              <LayoutDashboard className="h-4 w-4" />
              <span>{user.role === "CLIENT" ? "Business" : user.role === "CREATOR" ? "Creator" : "Admin"} workspace</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unread > 0 ? (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
                    {unread}
                  </span>
                ) : null}
              </button>
              {notificationsOpen ? (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-semibold">Notifications</p>
                    <form action={markNotificationsReadAction}>
                      <button className="text-xs font-medium text-blue-700 hover:underline">Mark all read</button>
                    </form>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-sm text-slate-500">No notifications yet</p>
                    ) : (
                      notifications.slice(0, 8).map((item) => (
                        <Link
                          key={item.id}
                          href={item.href ?? "#"}
                          className={cn(
                            "block border-b border-slate-50 px-4 py-3 hover:bg-slate-50",
                            !item.read && "bg-blue-50/50"
                          )}
                          onClick={() => setNotificationsOpen(false)}
                        >
                          <p className="text-sm font-medium text-slate-900">{item.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{item.body}</p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>
            <div className="relative">
              <button
                className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotificationsOpen(false);
                }}
              >
                <Avatar name={user.name} size="sm" />
                <span className="hidden text-sm font-medium text-slate-700 sm:block">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {profileOpen ? (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-medium text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Link
                    href={`/${user.role.toLowerCase()}/profile`}
                    className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => setProfileOpen(false)}
                  >
                    Profile settings
                  </Link>
                  <form action={logoutAction}>
                    <button className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50">
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </form>
                </div>
              ) : null}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export function initialsFor(name: string) {
  return initials(name);
}