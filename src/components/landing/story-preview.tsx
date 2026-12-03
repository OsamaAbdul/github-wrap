"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

import { LogoMark } from "@/components/shared/logo";
import { EASE, SPRING, TiltCard } from "@/components/shared/motion";

const BAR_HEIGHTS = [38, 55, 30, 72, 48, 90, 62, 44, 78, 52, 68, 84];

/**
 * Decorative preview of the Wrapped story format — strictly monochrome.
 * Every "number" is an abstract placeholder shape; the production experience
 * never shows fabricated statistics.
 *
 * Enhanced with scroll-linked parallax, 3D mouse-tracking tilt, and
 * spring hover/tap interactions on floating chips and bars.
 */
export function StoryPreview() {
  const reduceMotion = useReducedMotion();
  const containerRef = React.useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const frameY = useTransform(scrollYProgress, [0, 1], [28, -28]);
  const leftChipY = useTransform(scrollYProgress, [0, 1], [44, -44]);
  const rightChipY = useTransform(scrollYProgress, [0, 1], [32, -52]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative mx-auto w-[260px] sm:w-[290px] lg:w-full lg:max-w-[330px]"
    >
      {/* floating context chips with parallax + spring hover/tap */}
      <motion.div
        style={reduceMotion ? undefined : { y: leftChipY }}
        initial={reduceMotion ? false : { opacity: 0, x: -18, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
        className="absolute -left-10 top-14 z-20 hidden sm:block"
      >
        <motion.div
          whileHover={reduceMotion ? undefined : { scale: 1.07, y: -3, rotate: -2 }}
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          transition={SPRING}
          className="float-slower flex cursor-default items-center gap-2 rounded-full border border-white/15 bg-white px-4 py-2.5 text-black shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
        >
          <span className="text-base">✦</span>
          <span className="text-[11px] font-extrabold leading-tight">10 story slides</span>
        </motion.div>
      </motion.div>

      <motion.div
        style={reduceMotion ? undefined : { y: rightChipY }}
        initial={reduceMotion ? false : { opacity: 0, x: 18, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.55, ease: EASE }}
        className="absolute -right-6 bottom-28 z-20 hidden sm:block"
      >
        <motion.div
          whileHover={reduceMotion ? undefined : { scale: 1.07, y: -3, rotate: 2 }}
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          transition={SPRING}
          className="float-slow flex cursor-default items-center gap-2 rounded-full bg-white px-4 py-2.5 text-black shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
        >
          <div className="flex size-6 items-center justify-center rounded-full bg-black text-white">
            <Check className="size-3.5" aria-hidden="true" />
          </div>
          <span className="text-[11px] font-extrabold">Real GitHub data</span>
        </motion.div>
      </motion.div>

      {/* phone / story frame with 3D hover tilt & scroll parallax */}
      <motion.div
        style={reduceMotion ? undefined : { y: frameY }}
        initial={reduceMotion ? false : { opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.25, ease: EASE }}
      >
        <TiltCard maxTilt={6}>
          <div className="relative overflow-hidden rounded-[2.25rem] border border-white/15 bg-black shadow-[0_30px_70px_rgba(0,0,0,0.9)] transition-colors duration-300 hover:border-white/30">
            <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgba(255,255,255,0.16),transparent_60%),radial-gradient(100%_70%_at_80%_100%,rgba(255,255,255,0.08),transparent_55%)]" />
            <div className="relative flex flex-col gap-5 px-5 pb-8 pt-5">
              {/* story progress bars */}
              <div className="flex gap-1.5">
                {[100, 65, 0, 0, 0].map((width, index) => (
                  <div key={index} className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      className="h-full origin-left rounded-full bg-white"
                      style={{ width: `${width}%` }}
                      initial={reduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.7, delay: 0.45 + index * 0.12, ease: EASE }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <LogoMark size={26} />
                <span className="text-[11px] font-bold lowercase tracking-tight text-white/75">
                  github wrapped
                </span>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/60">
                  Your year in code
                </p>
                <p className="mt-2 text-2xl font-extrabold leading-tight text-white">
                  Every commit tells <span className="text-gradient">a story</span>
                </p>
              </div>

              {/* abstract "big number" placeholder */}
              <div className="flex items-center gap-3">
                <div className="h-14 w-32 rounded-2xl bg-white/20 blur-[1.5px]" />
                <div className="space-y-2">
                  <div className="h-2.5 w-20 rounded-full bg-white/25" />
                  <div className="h-2.5 w-14 rounded-full bg-white/15" />
                </div>
              </div>

              {/* abstract mini-stats */}
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((index) => (
                  <motion.div
                    key={index}
                    whileHover={reduceMotion ? undefined : { y: -2, borderColor: "rgba(255,255,255,0.25)" }}
                    transition={SPRING}
                    className="rounded-2xl border border-white/10 bg-white/5 p-2.5"
                  >
                    <div className="h-2 w-10 rounded-full bg-white/25" />
                    <div className="mt-2 h-5 w-full rounded-lg bg-white/15" />
                  </motion.div>
                ))}
              </div>

              {/* abstract chart placeholder with staggered bar rise */}
              <div className="flex h-20 items-end gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-3">
                {BAR_HEIGHTS.map((height, index) => (
                  <motion.div
                    key={index}
                    className="flex-1 origin-bottom rounded-t-md bg-[linear-gradient(180deg,#ffffff,#6d6d6d)] opacity-80"
                    style={{ height: `${height}%` }}
                    initial={reduceMotion ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    whileHover={reduceMotion ? undefined : { scaleY: 1.12, opacity: 1 }}
                    transition={{
                      scaleY: { duration: 0.55, delay: 0.5 + index * 0.035, ease: EASE },
                    }}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="h-2.5 w-16 rounded-full bg-white/20" />
                <div className="flex items-center gap-1 text-[11px] text-white/70">
                  Swipe to explore
                  <ArrowRight className="size-3" />
                </div>
              </div>
            </div>
          </div>
        </TiltCard>
      </motion.div>
    </div>
  );
}

