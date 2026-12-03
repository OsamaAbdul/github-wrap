"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { connectWithGitHub, disconnect } from "@/app/actions/auth";
import { GithubMark } from "@/components/shared/github-icon";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * Triggers the GitHub OAuth flow through a server action — the token exchange
 * happens entirely on the server, nothing sensitive touches the client.
 */
export function ConnectButton({
  enabled = true,
  size = "lg",
  className,
  label = "Connect with GitHub",
  redirectToHint,
}: {
  enabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
  redirectToHint?: string;
}) {
  const [pending, startTransition] = React.useTransition();

  const button = (
    <Button
      type="button"
      size={size}
      className={className}
      disabled={!enabled}
      loading={pending}
      onClick={() => startTransition(() => connectWithGitHub())}
    >
      {!pending ? <GithubMark className="size-4" /> : null}
      {label}
    </Button>
  );

  if (enabled) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <Button type="button" size={size} className={className} disabled>
            <GithubMark className="size-4" />
            {label}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>
        Add your GitHub OAuth credentials to <code>.env.local</code> to enable sign-in.
        {redirectToHint ? <p className="mt-1 text-muted">{redirectToHint}</p> : null}
      </TooltipContent>
    </Tooltip>
  );
}

export function SignOutButton({ className }: { className?: string }) {
  const [pending, startTransition] = React.useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={className}
      loading={pending}
      onClick={() => startTransition(() => disconnect())}
    >
      {pending ? <Loader2 className="size-3.5" aria-hidden="true" /> : null}
      Sign out
    </Button>
  );
}
