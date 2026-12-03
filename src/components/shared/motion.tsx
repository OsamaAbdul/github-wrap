"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

/** Shared easing — a gentle, premium deceleration. */
export const EASE = [0.22, 0.61, 0.36, 1] as const;

/** Shared spring for hover / press interactions. */
export const SPRING = { type: "spring", stiffness: 400, damping: 28, mass: 0.85 } as const;

/** Softer spring for 3D tilt, floating parallax, and layout pills. */
export const SOFT_SPRING = { type: "spring", stiffness: 260, damping: 26, mass: 0.9 } as const;

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

/**
 * Scroll progress bar pinned to the very top of the viewport.
 * Driven purely by MotionValues + useSpring — zero React re-renders on scroll.
 */
export function ScrollProgressBar({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-white/40 via-white to-white/70 shadow-[0_0_12px_rgba(255,255,255,0.65)]",
        className,
      )}
      style={{ scaleX }}
    />
  );
}

/**
 * Scroll reveal: fades and rises into view once, then stays put.
 * Honours `prefers-reduced-motion` by rendering statically.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  scale = 1,
  amount = 0.18,
  once = true,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  scale?: number;
  amount?: number;
  once?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y, scale }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Staggered group: direct `StaggerChild` children cascade in on scroll. */
export function StaggerGroup({
  children,
  className,
  amount = 0.12,
  staggerDelay = 0.075,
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
  y = 22,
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
          transition: { duration: 0.52, ease: EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Premium card behaviour: lifts on hover, gives subtle tap feedback, and
 * tracks the cursor with a soft monochrome radial spotlight (zero re-renders).
 */
export function LiftCard({
  children,
  className,
  hoverY = -5,
  pressScale = 0.992,
  spotlight = true,
  sweep = false,
}: {
  children: React.ReactNode;
  className?: string;
  hoverY?: number;
  pressScale?: number;
  spotlight?: boolean;
  sweep?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const spotlightBg = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(255, 255, 255, 0.09), transparent 72%)`;

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    if (!spotlight || reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  }

  return (
    <motion.div
      className={cn("group relative overflow-hidden", className)}
      onMouseMove={handleMouseMove}
      whileHover={reduceMotion ? undefined : { y: hoverY }}
      whileTap={reduceMotion ? undefined : { scale: pressScale }}
      transition={SPRING}
    >
      {spotlight && !reduceMotion ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlightBg }}
        />
      ) : null}
      <div className="relative z-10 h-full">{children}</div>
      {sweep ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(115deg, transparent 25%, rgba(255,255,255,0.08) 46%, transparent 66%)",
          }}
        />
      ) : null}
    </motion.div>
  );
}

/**
 * Interactive 3D perspective tilt card for hero showcase and shareable ID cards.
 * Uses MotionValues + useSpring for silky 60fps pointer tracking.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 7,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const reduceMotion = useReducedMotion();
  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, SOFT_SPRING);
  const rotateY = useSpring(rotateYRaw, SOFT_SPRING);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateXRaw.set(-py * maxTilt * 2);
    rotateYRaw.set(px * maxTilt * 2);
  }

  function handleMouseLeave() {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  }

  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={reduceMotion ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileTap={reduceMotion ? undefined : { scale: 0.985 }}
        transition={SPRING}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked parallax wrapper: gently translates vertically as the element
 * moves through the viewport.
 */
export function ScrollParallax({
  children,
  className,
  offset = 32,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) {
  const reduceMotion = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={reduceMotion ? undefined : { y }}>{children}</motion.div>
    </div>
  );
}

/**
 * GPU-composited progress / metric bar that animates `scaleX` from 0 to 1
 * when it enters the viewport (or on mount when `trigger="mount"`).
 */
export function AnimatedBar({
  percent,
  className,
  trackClassName,
  color,
  delay = 0,
  trigger = "view",
}: {
  /** Percentage from 0 to 100. */
  percent: number;
  className?: string;
  trackClassName?: string;
  color?: string;
  delay?: number;
  trigger?: "view" | "mount";
}) {
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(2, Math.min(100, percent));

  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-white/10", trackClassName)}>
      <motion.div
        className={cn(
          "h-full origin-left rounded-full bg-[linear-gradient(90deg,#ffffff,#9a9a9a)]",
          className,
        )}
        style={{
          width: `${clamped}%`,
          ...(color ? { background: color } : {}),
        }}
        initial={reduceMotion ? false : { scaleX: 0 }}
        animate={trigger === "mount" ? { scaleX: 1 } : undefined}
        whileInView={trigger === "view" ? { scaleX: 1 } : undefined}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.75, ease: EASE, delay }}
      />
    </div>
  );
}

/** Hover scale + springy press — for chips, icons, small interactive bits. */
export function Pressable({
  children,
  className,
  hoverScale = 1.04,
  tapScale = 0.95,
  hoverY = 0,
}: {
  children: React.ReactNode;
  className?: string;
  hoverScale?: number;
  tapScale?: number;
  hoverY?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn("inline-flex", className)}
      whileHover={reduceMotion ? undefined : { scale: hoverScale, y: hoverY }}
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
  y = 20,
  duration = 0.65,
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

/** Container for mount choreography — cascades direct `FadeInChild` children. */
export function FadeInGroup({
  children,
  className,
  staggerDelay = 0.08,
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
  y = 18,
  duration = 0.55,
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

/**
 * Accessible animated disclosure / accordion panel (replaces abrupt `<details>`).
 */
export function MotionDisclosure({
  title,
  children,
  className,
  defaultOpen = false,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const contentId = React.useId();

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-surface/60 transition-colors hover:border-white/25",
        className,
      )}
    >
      <motion.button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((value) => !value)}
        whileTap={{ scale: 0.995 }}
        transition={SPRING}
        className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left text-xs font-medium text-foreground"
      >
        <span>{title}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={SPRING}
          className="inline-flex shrink-0 text-white/70"
        >
          <ChevronDown className="size-4" aria-hidden="true" />
        </motion.span>
      </motion.button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={contentId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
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
