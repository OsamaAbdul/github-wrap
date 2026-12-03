"use client";

import * as React from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Info,
  LayoutDashboard,
  Pause,
  Play,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { MotionDisclosure, Pressable, SPRING } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { WrappedData } from "@/lib/analytics/types";
import type { PeriodOption } from "@/lib/analytics/period";
import { PeriodSelector } from "./period-selector";
import { buildSlides } from "./slides";
import { ShareModal, ShareTriggerButton } from "./share-modal";

const SLIDE_DURATION_MS = 7000;

const slideVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 48 : -48,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -36 : 36,
    opacity: 0,
    scale: 0.985,
  }),
};

const fadeVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

/** One progress segment — isolated component so the motion value is per-UI. */
function ProgressSegment({
  index,
  currentIndex,
  progress,
  total,
  onJump,
}: {
  index: number;
  currentIndex: number;
  progress: MotionValue<number>;
  total: number;
  onJump: (index: number) => void;
}) {
  const animatedWidth = useTransform(progress, (value) => `${value}%`);
  const complete = index < currentIndex;
  const isCurrent = index === currentIndex;

  return (
    <motion.button
      type="button"
      aria-label={`Go to slide ${index + 1} of ${total}`}
      aria-current={isCurrent ? "step" : undefined}
      onClick={() => onJump(index)}
      whileHover={{ scaleY: 1.8 }}
      whileTap={{ scaleY: 0.9 }}
      transition={SPRING}
      className="h-1 flex-1 origin-center overflow-hidden rounded-full bg-white/15 transition-opacity hover:opacity-90"
    >
      {complete ? (
        <div className="h-full w-full rounded-full bg-white/90" />
      ) : isCurrent ? (
        <motion.div
          className="h-full rounded-full bg-white/95"
          style={{ width: animatedWidth }}
        />
      ) : (
        <div className="h-full w-0 rounded-full bg-white/90" />
      )}
    </motion.button>
  );
}

export function WrappedExperience({
  data,
  periods,
  currentPeriodId,
}: {
  data: WrappedData;
  periods: PeriodOption[];
  currentPeriodId: string;
}) {
  const slides = React.useMemo(() => buildSlides(data), [data]);
  const reduceMotion = useReducedMotion();

  const [index, setIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(1);
  const [playing, setPlaying] = React.useState(!reduceMotion);
  const [shareOpen, setShareOpen] = React.useState(false);
  const progress = useMotionValue(0);

  const count = slides.length;

  const goTo = React.useCallback(
    (next: number, dir?: number) => {
      setDirection(dir ?? (next > index ? 1 : -1));
      setIndex(Math.min(count - 1, Math.max(0, next)));
      progress.set(0);
    },
    [count, index, progress],
  );

  const next = React.useCallback(() => goTo(index + 1, 1), [goTo, index]);
  const prev = React.useCallback(() => goTo(index - 1, -1), [goTo, index]);

  /* Autoplay: rAF-driven so the progress bar and the timer never desync. */
  React.useEffect(() => {
    if (!playing || shareOpen) return;
    let frame = 0;
    let last = performance.now();

    const step = (now: number) => {
      const delta = now - last;
      last = now;
      const value = progress.get() + (delta / SLIDE_DURATION_MS) * 100;
      if (value >= 100) {
        progress.set(0);
        if (index < count - 1) {
          setDirection(1);
          setIndex(index + 1);
        }
        return;
      }
      progress.set(value);
      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, shareOpen, index, count, progress]);

  /* Keyboard navigation. */
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        next();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        prev();
      } else if (event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        setPlaying((value) => !value);
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0, -1);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(count - 1, 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next, prev, goTo, count]);

  const isLast = index === count - 1;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3.5 px-3.5 pb-8 pt-4 sm:gap-4 sm:px-6 sm:pt-6">
      {/* brand + dashboard header */}
      <div className="flex items-center justify-between gap-2">
        <Pressable hoverScale={1.03} tapScale={0.96}>
          <Logo size={26} />
        </Pressable>
        <Pressable hoverScale={1.04} tapScale={0.95} className="shrink-0">
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-surface/90 px-3.5 text-xs font-semibold text-muted transition-colors hover:border-white/25 hover:text-foreground"
            aria-label="Open full dashboard"
          >
            <LayoutDashboard className="size-3.5" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>
        </Pressable>
      </div>

      {/* period switcher */}
      <PeriodSelector
        periods={periods}
        currentPeriodId={currentPeriodId}
        basePath="/wrapped"
        className="w-full justify-start sm:w-fit"
      />

      {/* 3-zone story frame: header (progress) / scrollable body / clean bottom controls */}
      <motion.div
        drag={reduceMotion ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.12}
        onDragEnd={(_, info) => {
          if (info.offset.x < -55) next();
          else if (info.offset.x > 55) prev();
        }}
        className="relative flex h-[min(78dvh,720px)] min-h-[500px] w-full select-none flex-col overflow-hidden rounded-[28px] border border-white/15 bg-[linear-gradient(165deg,#111111_0%,#161616_45%,#090909_100%)] shadow-card"
        role="group"
        aria-roledescription="story"
        aria-label={`GitHub Wrapped story, slide ${index + 1} of ${count}`}
      >
        {/* subtle top ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(75%_45%_at_50%_0%,rgba(255,255,255,0.12),transparent_65%)]"
        />

        {/* Zone 1: Progress segments + quiet slide indicator & play/pause */}
        <div
          onPointerDown={(event) => event.stopPropagation()}
          className="relative z-20 shrink-0 px-4 pb-2 pt-4 sm:px-5 sm:pt-5"
        >
          <div className="flex gap-1.5">
            {slides.map((slide, slideIndex) => (
              <ProgressSegment
                key={slide.id}
                index={slideIndex}
                currentIndex={index}
                progress={progress}
                total={count}
                onJump={(target) => goTo(target)}
              />
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-white/45">
            <span className="truncate font-medium tracking-wide">{slides[index].label}</span>
            <div className="flex shrink-0 items-center gap-2">
              <span className="tabular-nums">
                {index + 1}/{count}
              </span>
              <motion.button
                type="button"
                onClick={() => setPlaying((value) => !value)}
                aria-label={playing ? "Pause autoplay" : "Play automatically"}
                whileTap={reduceMotion ? undefined : { scale: 0.88 }}
                transition={SPRING}
                className="inline-flex size-6 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                {playing ? <Pause className="size-3" /> : <Play className="size-3" />}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Zone 2: Unobstructed scrollable slide body */}
        <div className="relative z-10 min-h-0 flex-1 overflow-y-auto thin-scroll">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={slides[index].id}
              custom={direction}
              variants={reduceMotion ? fadeVariants : slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduceMotion ? 0.15 : 0.34, ease: [0.22, 0.61, 0.36, 1] }}
              className="min-h-full"
            >
              {slides[index].content}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Zone 3: Minimal 3-button bottom bar — zero overlap, zero crowding */}
        <div
          onPointerDown={(event) => event.stopPropagation()}
          className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-t border-white/[0.07] bg-black/50 px-4 py-3.5 backdrop-blur-md sm:px-5 sm:py-4"
        >
          <motion.button
            type="button"
            onClick={prev}
            disabled={index === 0}
            aria-label="Previous slide"
            whileHover={index === 0 || reduceMotion ? undefined : { scale: 1.06, x: -2 }}
            whileTap={index === 0 || reduceMotion ? undefined : { scale: 0.9 }}
            transition={SPRING}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/85 transition-colors hover:bg-white/15 disabled:opacity-25"
          >
            <ChevronLeft className="size-5" />
          </motion.button>

          <ShareModal
            data={data}
            open={shareOpen}
            onOpenChange={setShareOpen}
            trigger={<ShareTriggerButton />}
          />

          <motion.button
            type="button"
            onClick={next}
            disabled={isLast}
            aria-label="Next slide"
            whileHover={isLast || reduceMotion ? undefined : { scale: 1.06, x: 2 }}
            whileTap={isLast || reduceMotion ? undefined : { scale: 0.9 }}
            transition={SPRING}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/85 transition-colors hover:bg-white/15 disabled:opacity-25"
          >
            <ChevronRight className="size-5" />
          </motion.button>
        </div>
      </motion.div>

      {/* quiet utility footer */}
      {!isLast ? (
        <div className="flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={() => goTo(count - 1, 1)}>
            Skip to summary →
          </Button>
        </div>
      ) : null}

      {data.notices.length > 0 ? (
        <div className="glass flex items-start gap-2.5 rounded-2xl p-3.5">
          <Info className="mt-0.5 size-4 shrink-0 text-accent-2" aria-hidden="true" />
          <div className="text-xs leading-relaxed text-muted">
            {data.notices.map((notice) => (
              <p key={notice}>{notice}</p>
            ))}
          </div>
        </div>
      ) : null}

      <MotionDisclosure title="How is this calculated?" className={cn("text-xs text-muted")}>
        <ul className="space-y-2 leading-relaxed">
          <li>
            <strong className="text-foreground">Commits, contributions, reviews and repo counts</strong>{" "}
            come from GitHub&apos;s <code className="rounded bg-surface-3 px-1">contributionsCollection</code>{" "}
            — the same source as your profile contribution graph.
          </li>
          <li>
            <strong className="text-foreground">Pull request and issue totals</strong> come from GitHub
            search counts (<code className="rounded bg-surface-3 px-1">author:you type:pr created:…</code>),
            which report exact totals rather than capped result lists.
          </li>
          <li>
            <strong className="text-foreground">Language mix</strong> is a documented estimate:{" "}
            {data.languages.method}
          </li>
          <li>
            <strong className="text-foreground">Personality</strong> is derived from your own numbers —
            every rule that fired is listed on the personality slide.
          </li>
        </ul>
      </MotionDisclosure>
    </div>
  );
}
