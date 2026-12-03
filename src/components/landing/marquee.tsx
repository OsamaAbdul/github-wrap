"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { EASE, SPRING } from "@/components/shared/motion";

const TICKER_ITEMS = [
  "Your commits",
  "Your pull requests",
  "Your code reviews",
  "Your streaks",
  "Your languages",
  "Your repositories",
  "Your year in code",
];

/** Rotated ticker band — reacts subtly to scroll position and pauses on hover. */
export function MarqueeBand() {
  const ref = React.useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const xShift = useTransform(scrollYProgress, [0, 1], [36, -36]);

  return (
    <section ref={ref} aria-hidden="true" className="relative overflow-hidden py-12">
      <div className="-rotate-2 transform scale-110">
        <div className="shine group flex items-center overflow-hidden py-4 shadow-2xl">
          <motion.div
            style={reduceMotion ? undefined : { x: xShift }}
            className="flex items-center"
          >
            <div className="animate-marquee flex items-center gap-8 whitespace-nowrap group-hover:[animation-play-state:paused]">
              {[0, 1, 2, 3].map((copy) => (
                <span key={copy} className="flex items-center gap-8">
                  {TICKER_ITEMS.map((item) => (
                    <span key={`${copy}-${item}`} className="flex items-center gap-8">
                      <span className="text-base font-black uppercase tracking-wider sm:text-lg">
                        {item}
                      </span>
                      <span className="size-2 shrink-0 rounded-full bg-black" />
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const CHIPS = [
  "commits",
  "pull requests",
  "code reviews",
  "streaks",
  "languages",
  "issues",
  "repositories",
  "stars",
  "heatmaps",
  "trends",
  "personality",
  "share cards",
];

const ROTATION_DEG = [-2, 3, 1, -3, 2, -1];

/** Scattered pill chips with staggered scroll reveal, straightening hover, and springy tap. */
export function ChipCloud() {
  const reduceMotion = useReducedMotion();

  return (
    <section aria-label="What is inside" className="mx-auto max-w-4xl px-4">
      <motion.div
        initial={reduceMotion ? false : "hidden"}
        whileInView={reduceMotion ? undefined : "visible"}
        viewport={{ once: true, amount: 0.25 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.04 } },
        }}
        className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
      >
        {CHIPS.map((chip, index) => {
          const restRotate = ROTATION_DEG[index % ROTATION_DEG.length];
          return (
            <motion.span
              key={chip}
              variants={{
                hidden: { opacity: 0, y: 16, scale: 0.9, rotate: restRotate * 1.5 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  rotate: restRotate,
                  transition: { duration: 0.45, ease: EASE },
                },
              }}
              whileHover={reduceMotion ? undefined : { scale: 1.09, y: -4, rotate: 0 }}
              whileTap={reduceMotion ? undefined : { scale: 0.93 }}
              transition={SPRING}
              className="shine inline-flex cursor-pointer select-none items-center justify-center rounded-full px-5 py-2.5 text-sm font-extrabold shadow-md sm:text-base"
            >
              {chip}
            </motion.span>
          );
        })}
      </motion.div>
    </section>
  );
}
