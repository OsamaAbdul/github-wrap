import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * GitHub Wrapped brand mark — renders the custom `/wrap.png` logo asset.
 * Uses a same-origin `<img>` so it works identically in Server Components,
 * Client Components, and `html-to-image` PNG exports (ID card, story, summary).
 */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/wrap.png"
      alt=""
      width={size}
      height={size}
      decoding="sync"
      aria-hidden="true"
      className={cn("shrink-0 rounded-[26%] object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}

export function Logo({
  size = 32,
  className,
  wordmarkClassName,
  href = "/",
  children,
}: {
  size?: number;
  className?: string;
  wordmarkClassName?: string;
  href?: string;
  children?: React.ReactNode;
}) {
  const isInverted = Boolean(wordmarkClassName?.includes("text-black"));

  return (
    <a
      href={href}
      className={cn("inline-flex items-center gap-2.5 transition-opacity hover:opacity-90", className)}
      aria-label="GitHub Wrapped — home"
    >
      <LogoMark size={size} />
      <span
        className={cn(
          "text-[15px] font-extrabold lowercase tracking-tight text-foreground sm:text-base",
          wordmarkClassName,
        )}
      >
        {children ?? (
          <>
            github{" "}
            <span className={isInverted ? "opacity-65" : "text-gradient"}>wrapped</span>
          </>
        )}
      </span>
    </a>
  );
}
