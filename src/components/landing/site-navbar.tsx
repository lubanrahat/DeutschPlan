"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  NavBody,
  NavItems,
  Navbar,
  NavbarButton,
  NavbarLogo,
} from "@/components/ui/resizable-navbar";

const navItems = [
  { name: "Product", link: "#product" },
  { name: "Roadmap", link: "#roadmap" },
  { name: "Method", link: "#method" },
];

export function SiteNavbar({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <Navbar>
      <NavBody>
        <NavbarLogo />
        <NavItems items={navItems} />
        <div className="relative z-20 flex items-center gap-2">
          <ThemeToggle />
          {signedIn ? (
            <NavbarButton as={Link} href="/dashboard" variant="primary">
              Open dashboard
            </NavbarButton>
          ) : (
            <>
              <NavbarButton as={Link} href="/login" variant="ghost">
                Sign in
              </NavbarButton>
              <NavbarButton as={Link} href="/register" variant="primary">
                Start free
              </NavbarButton>
            </>
          )}
        </div>
      </NavBody>

      <MobileNav>
        <MobileNavHeader>
          <NavbarLogo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <MobileNavToggle isOpen={open} onClick={() => setOpen(!open)} />
          </div>
        </MobileNavHeader>

        <MobileNavMenu isOpen={open} onClose={close}>
          <nav aria-label="Mobile" className="flex w-full flex-col">
            {navItems.map((item) => (
              <a
                key={item.link}
                href={item.link}
                onClick={close}
                className="rounded-xl px-2 py-3 text-base font-medium text-foreground transition-colors hover:bg-[var(--primary-soft)]"
              >
                {item.name}
              </a>
            ))}
          </nav>

          <div className="flex w-full flex-col gap-2 border-t border-[var(--card-border)] pt-4">
            {signedIn ? (
              <NavbarButton
                as={Link}
                href="/dashboard"
                variant="primary"
                className="w-full py-2.5"
                onClick={close}
              >
                Open dashboard
              </NavbarButton>
            ) : (
              <>
                <NavbarButton
                  as={Link}
                  href="/register"
                  variant="primary"
                  className="w-full py-2.5"
                  onClick={close}
                >
                  Start free
                </NavbarButton>
                <NavbarButton
                  as={Link}
                  href="/login"
                  variant="secondary"
                  className="w-full py-2.5"
                  onClick={close}
                >
                  Sign in
                </NavbarButton>
              </>
            )}
          </div>
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}
