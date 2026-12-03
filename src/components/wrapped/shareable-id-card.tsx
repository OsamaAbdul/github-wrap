"use client";

import * as React from "react";
import { Download } from "lucide-react";

import { TiltCard } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import { renderCardNodeToBlob, saveBlob } from "@/lib/export-card";
import { GitHubIdCard, ID_CARD, type IdCardData } from "./id-card";

/**
 * Interactive hanging ID card viewer with one-click 1080×1350 PNG download
 * for the public `/share/[data]` page.
 */
export function ShareableIdCardShowcase({ data }: { data: IdCardData }) {
  const captureRef = React.useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fileName = React.useMemo(() => {
    const periodSlug = data.periodLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return `github-wrapped-id-card-${data.login}-${periodSlug}.png`;
  }, [data.login, data.periodLabel]);

  async function handleDownload() {
    const node = captureRef.current;
    if (!node) return;
    setError(null);
    setExporting(true);
    try {
      const blob = await renderCardNodeToBlob(node, {
        width: ID_CARD.width,
        height: ID_CARD.height,
        pixelRatio: ID_CARD.scale,
      });
      saveBlob(blob, fileName);
    } catch (err) {
      console.error("[github-wrapped] share card export failed", err);
      setError("Could not export the ID card in this browser. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-col items-center">
      <TiltCard maxTilt={5} className="mx-auto w-fit">
        <div className="h-[405px] w-[324px] overflow-hidden rounded-[22px] border border-white/10 shadow-2xl sm:h-[675px] sm:w-[540px]">
          <div className="origin-top-left scale-[0.6] sm:scale-100">
            <div ref={captureRef} style={{ width: ID_CARD.width, height: ID_CARD.height }}>
              <GitHubIdCard data={data} />
            </div>
          </div>
        </div>
      </TiltCard>

      <div className="mt-6 flex flex-col items-center gap-2">
        <Button type="button" size="md" onClick={handleDownload} loading={exporting}>
          {!exporting ? <Download className="size-4" aria-hidden="true" /> : null}
          Download ID Card (PNG)
        </Button>
        {error ? (
          <p role="alert" className="text-xs text-white/80">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}

