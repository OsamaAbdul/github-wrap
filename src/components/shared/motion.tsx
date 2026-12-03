"use client";

import * as React from "react";
import {
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";

import { cn } from "@/lib/utils";

/** Shared easing — a gentle, premium deceleration. */
export const EASE = [0.22, 0.61, 0.36, 1] as const;

/** Shared spring for hover / press interactions. */
export const SPRING = { type: "spring", stiffness: 380, damping: 26, mass: 0.9 } as const;

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};

/**
 * Scroll reveal: fades and rises into view once, then stays put.
 * Honours `prefers-reduced-motion` by rendering statically.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  amount = 0.2,
  once = true,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
  once?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.65, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Staggered group: direct `StaggerChild` children cascade in on scroll. */
export function StaggerGroup({
  children,
  className,
  amount = 0.15,
  staggerDelay = 0.09,
}: {
  children: React.ReactNode;
  className?: string;
  amount?: number;
  staggerDelay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : "hidden"}
      whileInView={reduceMotion ? undefined : "visible"}
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: staggerDelay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerChild({
  children,
  className,
  y = 26,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.55, ease: EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Premium card behaviour: lifts on hover and reveals a soft specular sweep.
 * Wrap cards in this to get consistent, tasteful hover motion everywhere.
 */
export function LiftCard({
  children,
  className,
  hoverY = -6,
  sweep = true,
}: {
  children: React.ReactNode;
  className?: string;
  hoverY?: number;
  sweep?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn("group relative overflow-hidden", className)}
      whileHover={reduceMotion ? undefined : { y: hoverY }}
      transition={SPRING}
    >
      {children}
      {sweep ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(115deg, transparent 25%, rgba(255,255,255,0.08) 46%, transparent 66%)",
          }}
        />
      ) : null}
    </motion.div>
  );
}

/** Hover scale + springy press — for chips, icons, small interactive bits. */
export function Pressable({
  children,
  className,
  hoverScale = 1.05,
  tapScale = 0.94,
}: {
  children: React.ReactNode;
  className?: string;
  hoverScale?: number;
  tapScale?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      whileHover={reduceMotion ? undefined : { scale: hoverScale }}
      whileTap={reduceMotion ? undefined : { scale: tapScale }}
      transition={SPRING}
    >
      {children}
    </motion.div>
  );
}

/** One-shot mount choreography (hero elements, slide content). */
export function FadeIn({
  children,
  className,
  delay = 0,
  y = 22,
  duration = 0.7,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Container for mount choreography — cascades direct `FadeIn` children. */
export function FadeInGroup({
  children,
  className,
  staggerDelay = 0.1,
}: {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : "hidden"}
      animate={reduceMotion ? undefined : "visible"}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: staggerDelay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function FadeInChild({
  children,
  className,
  y = 22,
  duration = 0.6,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
  duration?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration, ease: EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Tracks scroll position (SSR-safe) for header state changes. */
export function useScrolled(threshold = 12): boolean {
  return React.useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("scroll", onStoreChange, { passive: true });
      return () => window.removeEventListener("scroll", onStoreChange);
    },
    () => window.scrollY > threshold,
    () => false,
  );
}

export { fadeUpVariants };
