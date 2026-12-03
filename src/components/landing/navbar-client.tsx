"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";

import { EASE, SPRING, useScrolled } from "@/components/shared/motion";
import { cn } from "@/lib/utils";

/**
 * Scroll-aware navbar frame: stays transparent at the top of the page, then
 * smoothly condenses into a floating frosted-glass capsule as you scroll.
 */
export function NavScrollShell({ children }: { children: React.ReactNode }) {
  const scrolled = useScrolled(24);
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      initial={reduceMotion ? false : { y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="fixed left-0 right-0 top-0 z-50"
    >
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div
          className={cn(
            "flex items-center justify-between rounded-full px-3 py-2 transition-all duration-300",
            scrolled
              ? "glass-strong shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
              : "border border-transparent bg-transparent",
          )}
        >
          {children}
        </div>
      </div>
    </motion.header>
  );
}

/**
 * Desktop navigation links with a shared-element spring hover pill and
 * tactile click press.
 */
export function NavLinks({ links }: { links: Array<{ href: string; label: string }> }) {
  const [hoveredHref, setHoveredHref] = React.useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  return (
    <nav
      aria-label="Main navigation"
      className="hidden items-center gap-1 md:flex"
      onMouseLeave={() => setHoveredHref(null)}
    >
      {links.map((link) => {
        const isHovered = hoveredHref === link.href;
        return (
          <motion.a
            key={link.href}
            href={link.href}
            onMouseEnter={() => setHoveredHref(link.href)}
            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
            transition={SPRING}
            className="relative rounded-full px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider text-white/80 transition-colors hover:text-white"
          >
            {isHovered && !reduceMotion ? (
              <motion.span
                layoutId="nav-hover-pill"
                className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-white/10"
                transition={SPRING}
              />
            ) : null}
            {link.label}
          </motion.a>
        );
      })}
    </nav>
  );
}

