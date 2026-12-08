"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Brand } from "@/components/brand";
import { StudyTimer } from "@/components/study-timer";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/primitives";
import { authClient } from "@/lib/auth-client";
import { mobileNav, primaryNav } from "@/lib/constants";
import { cn, initials } from "@/lib/utils";

type ShellUser = {
  name: string;
  email: string;
  image?: string | null;
};

export function AppShell({
  user,
  children,
}: {
  user: ShellUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem =
    primaryNav.find(
      (item) =>
        pathname === item.href ||
        (item.href !== "/dashboard" && pathname.startsWith(item.href)),
    ) ?? primaryNav[0];

  async function signOut() {
    await authClient.signOut();
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="relative flex min-h-dvh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-[var(--card-solid)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-[var(--card-border)] bg-[var(--sidebar)] px-4 pb-5 pt-6 lg:flex">
        <div className="px-2">
          <Brand />
        </div>
        <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto pr-1" aria-label="Primary">
          {primaryNav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-[var(--primary-soft)] font-medium text-[var(--primary)]"
                    : "text-muted hover:bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)] hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-[var(--primary)]"
                  />
                ) : null}
                <Icon className="h-[18px] w-[18px]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 rounded-2xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--primary-soft)_55%,transparent)] p-4">
          <p className="text-sm font-semibold text-foreground">A1 → B1 goal</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Small daily sessions beat weekend cramming. Your plan adapts to what
            you actually finish.
          </p>
          <Link
            href="/roadmap"
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Open roadmap →
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-[var(--card-border)] bg-[color-mix(in_srgb,var(--background)_85%,transparent)] backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
              >
                <Menu />
              </Button>
              <div className="hidden lg:block">
                <p className="text-2xs uppercase tracking-[0.18em] text-muted">
                  Workspace
                </p>
                <p className="text-sm font-medium">{activeItem.label}</p>
              </div>
              <div className="lg:hidden">
                <Brand compact />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:block">
                <StudyTimer compact />
              </div>
              <ThemeToggle />
              <UserMenu user={user} onSignOut={signOut} />
            </div>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1500px] flex-1 px-4 pb-24 pt-6 focus:outline-none sm:px-6 lg:px-8 lg:pb-10 lg:pt-8"
        >
          {children}
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--card-border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-xl lg:hidden"
        aria-label="Mobile navigation"
      >
        <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
          {mobileNav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-11 min-w-14 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <button
              className="absolute inset-0 bg-black/45 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative h-full w-[290px] overflow-y-auto border-r border-[var(--card-border)] bg-[var(--background-elevated)] p-5"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
            >
              <div className="flex items-center justify-between">
                <Brand />
                <Button
                  variant="ghost"
                  size="iconSm"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                >
                  <X />
                </Button>
              </div>
              <nav className="mt-6 flex flex-col gap-1" aria-label="Primary">
                {primaryNav.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" &&
                      pathname.startsWith(item.href));
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "bg-[var(--primary-soft)] font-medium text-[var(--primary)]"
                          : "text-muted",
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function UserMenu({
  user,
  onSignOut,
}: {
  user: ShellUser;
  onSignOut: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-xl border border-[var(--card-border)] bg-[var(--card-solid)] py-1.5 pl-1.5 pr-2.5 text-sm transition-colors hover:border-[var(--card-border-strong)]"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Avatar user={user} />
        <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-muted" />
      </button>
      <AnimatePresence>
        {open ? (
          <>
            <button
              className="fixed inset-0 z-40 cursor-default"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="glass-strong absolute right-0 z-50 mt-2 w-60 rounded-2xl p-2"
              role="menu"
            >
              <div className="border-b border-[var(--card-border)] px-3 py-2.5">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setOpen(false)}
                className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted hover:bg-[var(--primary-soft)] hover:text-foreground"
                role="menuitem"
              >
                <UserRound className="h-4 w-4" />
                Profile
              </Link>
              <Link
                href="/settings"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted hover:bg-[var(--primary-soft)] hover:text-foreground"
                role="menuitem"
              >
                <Settings className="h-4 w-4" />
                Preferences
              </Link>
              <button
                onClick={onSignOut}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                role="menuitem"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Avatar({ user }: { user: ShellUser }) {
  if (user.image) {
    return (
      <Image
        src={user.image}
        alt={`${user.name}'s avatar`}
        width={28}
        height={28}
        unoptimized
        className="h-7 w-7 rounded-lg object-cover"
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--primary-soft)] text-xs font-semibold text-[var(--primary)]">
      {initials(user.name) || "DP"}
    </span>
  );
}
