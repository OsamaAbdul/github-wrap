import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LayoutDashboard, Sparkles } from "lucide-react";

import { ConnectButton, SignOutButton } from "@/components/shared/connect-button";
import { Logo } from "@/components/shared/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession, type AppSession } from "@/lib/session";
import { MobileMenu } from "./mobile-menu";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#privacy", label: "Privacy" },
  { href: "#faq", label: "FAQ" },
];

function NavActions({ session, enabled }: { session: AppSession | null; enabled: boolean }) {
  if (!session) {
    return <ConnectButton enabled={enabled} size="sm" label="Connect with GitHub" />;
  }

  return (
    <>
      <Link
        href="/dashboard"
        className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-white/80 transition-colors hover:text-white lg:inline-flex"
      >
        <LayoutDashboard className="size-3.5" aria-hidden="true" />
        Dashboard
      </Link>
      <Link
        href="/wrapped"
        className="shine hidden items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-transform hover:scale-105 sm:inline-flex"
      >
        <Sparkles className="size-3.5" aria-hidden="true" />
        My Wrapped
      </Link>
      {session.image ? (
        <Image
          src={session.image}
          alt={`${session.login}'s avatar`}
          width={32}
          height={32}
          className="hidden size-8 rounded-full border border-white/20 sm:block"
        />
      ) : null}
      <SignOutButton className="hidden sm:inline-flex" />
    </>
  );
}

/** Request-time session island (keeps the rest of the page statically renderable). */
async function NavSession({ enabled }: { enabled: boolean }) {
  const session = await getSession();
  return <NavActions session={session} enabled={enabled} />;
}

export function Navbar({ enabled }: { enabled: boolean }) {
  return (
    <header className="fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Logo
            size={26}
            className="shine rounded-full px-4 py-2.5 transition-transform hover:scale-105"
            wordmarkClassName="text-black"
          />

          <nav aria-label="Main navigation" className="hidden items-center gap-3 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-2 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white/80 transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Suspense fallback={<Skeleton className="h-9 w-44 rounded-full" />}>
              <NavSession enabled={enabled} />
            </Suspense>
            <div className="md:hidden">
              <MobileMenu links={NAV_LINKS} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
