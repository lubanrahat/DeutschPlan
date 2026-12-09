"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import React, { useState } from "react";

import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";

interface NavbarProps {
  children: React.ReactNode;
  className?: string;
}

interface NavBodyProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface NavItemsProps {
  items: {
    name: string;
    link: string;
  }[];
  className?: string;
  onItemClick?: () => void;
}

interface MobileNavProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface MobileNavHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface MobileNavMenuProps {
  children: React.ReactNode;
  className?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const Navbar = ({ children, className }: NavbarProps) => {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setVisible(latest > 24);
  });

  return (
    <motion.div
      className={cn("sticky inset-x-0 top-0 z-40 w-full", className)}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(
              child as React.ReactElement<{ visible?: boolean }>,
              { visible },
            )
          : child,
      )}
    </motion.div>
  );
};

export const NavBody = ({ children, className, visible }: NavBodyProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={{
        width: visible ? "40%" : "100%",
        y: visible ? 16 : 0,
      }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 200, damping: 40 }
      }
      style={{ minWidth: 800 }}
      className={cn(
        "relative z-[60] mx-auto hidden w-full max-w-6xl flex-row items-center justify-between self-start rounded-full px-5 py-2 ring-1 ring-transparent lg:flex sm:px-8",
        visible &&
          "bg-[color-mix(in_srgb,var(--background)_96%,transparent)] ring-[var(--card-border)] shadow-[0_22px_50px_-32px_rgba(var(--shadow-color),0.55)] backdrop-blur-xl",
        className,
      )}
    >
      {children}
    </motion.div>
  );
};

export const NavItems = ({ items, className, onItemClick }: NavItemsProps) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      onMouseLeave={() => setHovered(null)}
      className={cn(
        "absolute inset-0 hidden flex-1 flex-row items-center justify-center space-x-1 text-sm font-medium text-muted lg:flex",
        className,
      )}
    >
      {items.map((item, idx) => (
        <a
          onMouseEnter={() => setHovered(idx)}
          onClick={onItemClick}
          className={cn(
            "relative px-4 py-2 transition-colors hover:text-foreground",
            hovered === idx && "text-foreground",
          )}
          key={`link-${idx}`}
          href={item.link}
        >
          {hovered === idx &&
            (reduceMotion ? (
              <div className="absolute inset-0 h-full w-full rounded-full bg-[var(--primary-soft)]" />
            ) : (
              <motion.div
                layoutId="navbar-hovered"
                className="absolute inset-0 h-full w-full rounded-full bg-[var(--primary-soft)]"
              />
            ))}
          <span className="relative z-20">{item.name}</span>
        </a>
      ))}
    </motion.div>
  );
};

export const MobileNav = ({ children, className, visible }: MobileNavProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={{
        width: visible ? "92%" : "100%",
        borderRadius: visible ? "1.25rem" : "0rem",
        y: visible ? 12 : 0,
      }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 220, damping: 40 }
      }
      className={cn(
        "relative z-50 mx-auto flex w-full max-w-6xl flex-col items-center justify-between px-5 py-2 ring-1 ring-transparent lg:hidden sm:px-8",
        visible &&
          "bg-[color-mix(in_srgb,var(--background)_96%,transparent)] ring-[var(--card-border)] shadow-[0_22px_50px_-34px_rgba(var(--shadow-color),0.55)] backdrop-blur-xl",
        className,
      )}
    >
      {children}
    </motion.div>
  );
};

export const MobileNavHeader = ({
  children,
  className,
}: MobileNavHeaderProps) => {
  return (
    <div
      className={cn(
        "flex w-full flex-row items-center justify-between gap-3",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const MobileNavMenu = ({
  children,
  className,
  isOpen,
}: MobileNavMenuProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="mobile-menu"
          initial={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "absolute inset-x-2 top-[calc(100%_+_0.5rem)] z-50 flex w-auto flex-col items-start justify-start gap-4 rounded-2xl border border-[var(--card-border-strong)] bg-[var(--card-solid)] p-4 shadow-[0_28px_60px_-30px_rgba(var(--shadow-color),0.6)]",
            className,
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const MobileNavToggle = ({
  isOpen,
  onClick,
}: {
  isOpen: boolean;
  onClick: () => void;
}) => {
  const Icon = isOpen ? X : Menu;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? "Close menu" : "Open menu"}
      aria-expanded={isOpen}
      aria-controls="mobile-menu"
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--card-border)] bg-[var(--card-solid)] text-foreground transition-colors hover:border-[var(--card-border-strong)] hover:text-[var(--primary)]"
    >
      <Icon className="h-5 w-5" />
    </button>
  );
};

export const NavbarLogo = ({ className }: { className?: string }) => {
  return (
    <div className={cn("relative z-20 flex items-center", className)}>
      <Brand href="/" compact className="min-[380px]:hidden" />
      <Brand href="/" className="hidden min-[380px]:flex" />
    </div>
  );
};

export const NavbarButton = ({
  href,
  as: Tag = "a",
  children,
  className,
  variant = "primary",
  ...props
}: {
  href?: string;
  as?: React.ElementType;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
} & (
  | React.ComponentPropsWithoutRef<"a">
  | React.ComponentPropsWithoutRef<"button">
)) => {
  const baseStyles =
    "relative inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors";

  const variantStyles = {
    primary:
      "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[0_10px_24px_-16px_rgba(var(--shadow-color),0.7)] hover:bg-[color-mix(in_srgb,var(--primary)_88%,black)]",
    secondary:
      "border border-[var(--card-border-strong)] bg-transparent text-foreground hover:border-[var(--primary)] hover:text-[var(--primary)]",
    ghost: "text-muted hover:bg-[var(--primary-soft)] hover:text-foreground",
  };

  return (
    <Tag
      href={href}
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {children}
    </Tag>
  );
};
