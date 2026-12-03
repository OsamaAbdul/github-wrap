"use client";

export interface CaptureOptions {
  width: number;
  height?: number;
  pixelRatio: number;
  backgroundColor?: string;
}

/** Ensure every `<img>` inside `node` has finished loading before rasterising. */
async function waitForImages(node: HTMLElement): Promise<void> {
  const images = Array.from(node.querySelectorAll("img"));
  await Promise.all(
    images.map(async (img) => {
      if (img.complete && img.naturalWidth > 0) {
        if (typeof img.decode === "function") {
          await img.decode().catch(() => {});
        }
        return;
      }
      await new Promise<void>((resolve) => {
        const done = () => {
          img.removeEventListener("load", done);
          img.removeEventListener("error", done);
          resolve();
        };
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
        window.setTimeout(done, 4000);
      });
    }),
  );
}

/**
 * Render a fixed-geometry card DOM node to a high-resolution PNG Blob.
 * Uses `cacheBust: false` so same-origin `/api/avatar?url=...` query strings
 * are preserved intact, with an automatic retry without web-font embedding.
 */
export async function renderCardNodeToBlob(
  node: HTMLElement,
  options: CaptureOptions,
): Promise<Blob> {
  await waitForImages(node);

  const { toBlob } = await import("html-to-image");
  const config = {
    width: options.width,
    height: options.height,
    pixelRatio: options.pixelRatio,
    backgroundColor: options.backgroundColor ?? "#050505",
    cacheBust: false,
  };

  try {
    const blob = await toBlob(node, config);
    if (blob && blob.size > 0) return blob;
    throw new Error("Export produced an empty image");
  } catch (primaryError) {
    console.warn("[github-wrapped] export retry without embedded fonts", primaryError);
    const blob = await toBlob(node, { ...config, skipFonts: true });
    if (blob && blob.size > 0) return blob;
    throw primaryError;
  }
}

/** Save a Blob via an object URL — works reliably across Safari, Chrome, Firefox. */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

