import { cn } from "@/lib/utils";

export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="gw-logo-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2b2b2b" />
          <stop offset="100%" stopColor="#0a0a0a" />
        </linearGradient>
        <linearGradient id="gw-logo-bars" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#9e9e9e" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="31" height="31" rx="9" fill="url(#gw-logo-chrome)" stroke="rgba(255,255,255,0.28)" />
      <rect x="7" y="18" width="4" height="6" rx="1.5" fill="url(#gw-logo-bars)" />
      <rect x="14" y="13" width="4" height="11" rx="1.5" fill="url(#gw-logo-bars)" />
      <rect x="21" y="9" width="4" height="15" rx="1.5" fill="url(#gw-logo-bars)" />
    </svg>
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
            github <span className="text-gradient">wrapped</span>
          </>
        )}
      </span>
    </a>
  );
}
