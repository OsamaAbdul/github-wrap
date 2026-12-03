"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Download, Link2, Share2 } from "lucide-react";

import { EASE, SOFT_SPRING } from "@/components/shared/motion";
import { LinkedInMark, XMark } from "@/components/shared/social-icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { renderCardNodeToBlob, saveBlob } from "@/lib/export-card";
import { encodeSharePayload, shareText, toSharePayload } from "@/lib/share";
import type { WrappedData } from "@/lib/analytics/types";
import { GitHubIdCard, ID_CARD, toIdCardData, type IdCardData } from "./id-card";
import { StoryCard, STORY_CARD } from "./story-card";
import { SummaryCard } from "./summary-card";

type CardKind = "id" | "story" | "summary";

interface CardConfig {
  label: string;
  description: string;
  /** Preview scale inside the dialog. */
  previewScale: number;
  /** Capture geometry for the PNG export. */
  capture: { width: number; height?: number; pixelRatio: number };
  filename: (login: string, period: string) => string;
}

const CARDS: Record<CardKind, CardConfig> = {
  id: {
    label: "ID Card",
    description: "Collectible hanging ID card with lanyard · 1080×1350 (4:5)",
    previewScale: 0.62,
    capture: { width: ID_CARD.width, height: ID_CARD.height, pixelRatio: ID_CARD.scale },
    filename: (login, period) => `github-wrapped-id-card-${login}-${period}.png`,
  },
  story: {
    label: "Story",
    description: "Vertical story card · 1080×1920 (9:16)",
    previewScale: 0.62,
    capture: { width: STORY_CARD.width, height: STORY_CARD.height, pixelRatio: STORY_CARD.scale },
    filename: (login, period) => `github-wrapped-story-${login}-${period}.png`,
  },
  summary: {
    label: "Summary",
    description: "Full summary card · high-res PNG",
    previewScale: 0.62,
    capture: { width: 448, pixelRatio: 2 },
    filename: (login, period) => `github-wrapped-summary-${login}-${period}.png`,
  },
};

const CAPTURE_BACKGROUND = "#050505";

function PreviewSurface({
  kind,
  cardData,
  data,
  captureRef,
}: {
  kind: CardKind;
  cardData: IdCardData;
  data: WrappedData;
  captureRef: React.RefObject<HTMLDivElement | null>;
}) {
  const config = CARDS[kind];
  const reduceMotion = useReducedMotion();

  return (
    <div className="flex h-[325px] items-center justify-center overflow-hidden sm:h-[450px]">
      <div className="scale-[0.76] sm:scale-100">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={kind}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: config.previewScale * 0.94, y: 10 }}
            animate={{ opacity: 1, scale: config.previewScale, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: config.previewScale * 0.94, y: -10 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="origin-center"
          >
            <motion.div
              whileHover={
                kind === "id" && !reduceMotion
                  ? { rotate: [0, -1.6, 1.2, -0.6, 0], transition: { duration: 1.1, ease: EASE } }
                  : undefined
              }
              transition={SOFT_SPRING}
              style={{ transformOrigin: "50% 0%" }}
            >
              <div
                ref={captureRef}
                className="overflow-hidden rounded-[22px]"
                style={{ width: config.capture.width, height: config.capture.height }}
              >
                {kind === "id" ? <GitHubIdCard data={cardData} /> : null}
                {kind === "story" ? <StoryCard data={cardData} /> : null}
                {kind === "summary" ? (
                  <div style={{ width: config.capture.width }}>
                    <SummaryCard data={data} />
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Share & download center: three exportable social assets (ID card, story
 * card, summary card) plus share links and social intents.
 */
export function ShareModal({
  data,
  trigger,
  open: controlledOpen,
  onOpenChange,
}: {
  data: WrappedData;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  const [kind, setKind] = React.useState<CardKind>("id");
  const [copied, setCopied] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const [exportError, setExportError] = React.useState<string | null>(null);
  const captureRef = React.useRef<HTMLDivElement>(null);

  const cardData = React.useMemo(() => toIdCardData(data), [data]);
  const payload = React.useMemo(() => toSharePayload(data), [data]);
  const text = React.useMemo(() => shareText(payload), [payload]);

  const shareUrl = React.useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/share/${encodeSharePayload(payload)}`;
  }, [payload]);

  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const config = CARDS[kind];

  const fileName = React.useMemo(() => {
    const periodSlug = payload.p.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return config.filename(payload.u, periodSlug);
  }, [config, payload.p, payload.u]);

  /** Render the active card to a PNG Blob, waiting for the avatar image first. */
  async function renderCardBlob(): Promise<Blob> {
    const node = captureRef.current;
    if (!node) throw new Error("Card preview is not mounted");

    return renderCardNodeToBlob(node, {
      ...config.capture,
      backgroundColor: CAPTURE_BACKGROUND,
    });
  }

  async function handleDownload() {
    setExportError(null);
    setExporting(true);
    try {
      saveBlob(await renderCardBlob(), fileName);
    } catch (error) {
      console.error("[github-wrapped] card export failed", error);
      setExportError("Export failed in this browser. Try again — or copy the share link instead.");
    } finally {
      setExporting(false);
    }
  }

  async function handleShareImage() {
    setExportError(null);
    setExporting(true);
    try {
      const blob = await renderCardBlob();
      const file = new File([blob], fileName, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "My GitHub Wrapped" });
      } else {
        saveBlob(blob, fileName);
      }
    } catch (error) {
      if ((error as Error)?.name === "AbortError") return; // share sheet dismissed
      console.error("[github-wrapped] image share failed", error);
      setExportError("Sharing the image failed. Use Download image instead.");
    } finally {
      setExporting(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent className="max-h-[92vh] overflow-y-auto thin-scroll">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="size-5 text-white" aria-hidden="true" />
            Share & download
          </DialogTitle>
          <DialogDescription>
            Three social-ready cards, exported as high-resolution PNGs — or share a
            link that carries only your headline numbers.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={kind} onValueChange={(value) => setKind(value as CardKind)}>
          <TabsList className="w-full">
            {(Object.keys(CARDS) as CardKind[]).map((key) => (
              <TabsTrigger key={key} value={key} className="flex-1">
                {CARDS[key].label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <PreviewSurface
          kind={kind}
          cardData={cardData}
          data={data}
          captureRef={captureRef}
        />

        <p className="-mt-1 text-center text-xs text-white/50">{config.description}</p>

        <div className="grid grid-cols-2 gap-2.5">
          <Button
            type="button"
            onClick={handleDownload}
            loading={exporting}
            className="col-span-2 sm:col-span-1"
          >
            {!exporting ? <Download className="size-4" aria-hidden="true" /> : null}
            {kind === "id" ? "Download ID Card" : "Download image"}
          </Button>

          {canNativeShare ? (
            <Button
              type="button"
              variant="secondary"
              onClick={handleShareImage}
              loading={exporting}
              className="col-span-2 sm:col-span-1"
            >
              {!exporting ? <Share2 className="size-4" aria-hidden="true" /> : null}
              Share image
            </Button>
          ) : null}

          <Button
            type="button"
            variant="secondary"
            onClick={handleCopy}
            className={canNativeShare ? "col-span-2" : "col-span-2 sm:col-span-1"}
          >
            {copied ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
            {copied ? "Link copied!" : "Copy share link"}
          </Button>

          <Button asChild variant="outline">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <XMark className="size-4" />
              Post on X
            </a>
          </Button>

          <Button asChild variant="outline">
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkedInMark className="size-4" />
              LinkedIn
            </a>
          </Button>
        </div>

        {exportError ? (
          <p
            role="alert"
            className="mt-2 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs text-white"
          >
            {exportError}
          </p>
        ) : null}

        <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-white/45">
          <Link2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span className="break-all">{shareUrl || "Share link generated on this device."}</span>
        </p>
      </DialogContent>
    </Dialog>
  );
}

export const ShareTriggerButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof Button>
>(function ShareTriggerButton({ className, ...props }, ref) {
  return (
    <Button
      ref={ref}
      type="button"
      variant="primary"
      size="sm"
      className={`h-10 px-5 text-xs sm:text-sm ${className ?? ""}`}
      {...props}
    >
      <Share2 className="size-3.5 sm:size-4" aria-hidden="true" />
      <span>Share &amp; export</span>
    </Button>
  );
});
