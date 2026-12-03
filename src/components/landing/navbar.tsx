import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LayoutDashboard, Sparkles } from "lucide-react";

import { ConnectButton, SignOutButton } from "@/components/shared/connect-button";
import { Logo } from "@/components/shared/logo";
import { Pressable } from "@/components/shared/motion";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession, type AppSession } from "@/lib/session";
import { MobileMenu } from "./mobile-menu";
import { NavLinks, NavScrollShell } from "./navbar-client";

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
      <Pressable hoverScale={1.04} tapScale={0.95} className="hidden lg:inline-flex">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LayoutDashboard className="size-3.5" aria-hidden="true" />
          Dashboard
        </Link>
      </Pressable>
      <Pressable hoverScale={1.04} tapScale={0.95} className="hidden sm:inline-flex">
        <Link
          href="/wrapped"
          className="shine inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider"
        >
          <Sparkles className="size-3.5" aria-hidden="true" />
          My Wrapped
        </Link>
      </Pressable>
      {session.image ? (
        <Pressable hoverScale={1.08} tapScale={0.94} className="hidden sm:inline-flex">
          <Image
            src={session.image}
            alt={`${session.login}'s avatar`}
            width={32}
            height={32}
            className="size-8 rounded-full border border-white/20"
          />
        </Pressable>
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
    <NavScrollShell>
      <Pressable hoverScale={1.04} tapScale={0.96}>
        <Logo
          size={24}
          className="shine rounded-full px-3 py-1.5 sm:px-4 sm:py-2"
          wordmarkClassName="text-black"
        />
      </Pressable>

      <NavLinks links={NAV_LINKS} />

      <div className="flex items-center gap-2.5">
        <Suspense fallback={<Skeleton className="h-9 w-44 rounded-full" />}>
          <NavSession enabled={enabled} />
        </Suspense>
        <div className="md:hidden">
          <MobileMenu links={NAV_LINKS} />
        </div>
      </div>
    </NavScrollShell>
  );
}
