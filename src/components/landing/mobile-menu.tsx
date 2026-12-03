"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";

export function MobileMenu({ links }: { links: Array<{ href: string; label: string }> }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Toggle navigation menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="rounded-xl border border-white/15 bg-white/10 p-2 text-white/90 backdrop-blur-md transition-colors hover:bg-white/20"
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
      </button>

      {open ? (
        <div className="glass-strong absolute right-0 top-12 w-56 rounded-2xl p-2">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
