import Link from "next/link";

import { GithubMark } from "@/components/shared/github-icon";
import { LogoMark } from "@/components/shared/logo";
import { Pressable, Reveal } from "@/components/shared/motion";

const FOOTER_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#privacy", label: "Privacy Policy" },
  { href: "#faq", label: "FAQ" },
  { href: "https://docs.github.com/en/rest", label: "GitHub API Docs", external: true },
];

/**
 * Inverted footer — the FinChatte signature: a solid accent panel with the
 * giant lowercase wordmark. In strict black & white the accent is polished
 * white, so the footer flips to white with black type.
 */
export function Footer() {
  return (
    <footer className="w-full bg-white text-black">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 border-b border-black/15 px-4 pb-12 pt-16 sm:flex-row sm:px-6 lg:px-8">
        <Pressable hoverScale={1.04} tapScale={0.96}>
          <Link href="/" className="flex items-center gap-2">
            <LogoMark size={28} />
            <span className="text-xl font-extrabold lowercase tracking-tight">github wrapped</span>
          </Link>
        </Pressable>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-bold text-black/80"
        >
          {FOOTER_LINKS.map((link, index) => (
            <span key={link.label} className="flex items-center gap-4">
              <Pressable hoverScale={1.05} tapScale={0.95}>
                <a
                  href={link.href}
                  {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="transition-colors hover:text-black"
                >
                  {link.label}
                </a>
              </Pressable>
              {index < FOOTER_LINKS.length - 1 ? <span aria-hidden="true">·</span> : null}
            </span>
          ))}
        </nav>
      </div>

      <Reveal className="mx-auto flex max-w-6xl flex-col items-center px-4 py-16 text-center sm:px-6 lg:px-8">
        <Pressable hoverScale={1.1} tapScale={0.92} hoverY={-3}>
          <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-black text-white shadow-xl">
            <GithubMark className="size-10" />
          </div>
        </Pressable>
        <span className="select-none text-6xl font-black lowercase tracking-tighter sm:text-8xl">
          github wrapped
        </span>
        <p className="mt-6 text-xs font-bold text-black/60 sm:text-sm">
          Built on the GitHub REST & GraphQL APIs · Not affiliated with GitHub, Inc.
        </p>
        <p className="mt-1 text-xs font-bold text-black/60">
          All rights reserved © GitHub Wrapped
        </p>
      </Reveal>
    </footer>
  );
}
