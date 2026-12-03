import { AlertTriangle, Check, Copy } from "lucide-react";

import type { SetupCheck } from "@/lib/env";
import { Badge } from "@/components/ui/badge";

/**
 * Shown on the landing page when a GitHub OAuth App has not been configured
 * yet, so the project is runnable and self-explanatory out of the box.
 */
export function SetupChecklist({ checks }: { checks: SetupCheck[] }) {
  return (
    <section
      aria-label="Setup required"
      className="mx-auto w-full max-w-6xl px-4 pb-10 pt-28 sm:px-6"
    >
      <div className="glass rounded-3xl border-white/25 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="light">
            <AlertTriangle className="size-3.5" aria-hidden="true" />
            Setup required
          </Badge>
          <h2 className="text-base font-extrabold tracking-tight">
            Connect a GitHub OAuth App to enable sign-in
          </h2>
        </div>

        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li className="rounded-2xl border border-white/10 bg-black/40 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-white/50">Step 01</p>
            <p className="mt-1 text-sm">
              Create an OAuth App under{" "}
              <span className="text-white">GitHub → Settings → Developer settings → OAuth Apps</span>.
            </p>
          </li>
          <li className="rounded-2xl border border-white/10 bg-black/40 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-white/50">Step 02</p>
            <p className="mt-1 text-sm">
              Callback URL:{" "}
              <code className="mt-1 block break-all rounded-md bg-white/10 px-2 py-1 font-mono text-xs text-white">
                {`{APP_URL}/api/auth/callback/github`}
              </code>
            </p>
          </li>
          <li className="rounded-2xl border border-white/10 bg-black/40 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-white/50">Step 03</p>
            <p className="mt-1 text-sm">
              Copy <code className="rounded bg-white/10 px-1 font-mono text-xs">.env.example</code> to{" "}
              <code className="rounded bg-white/10 px-1 font-mono text-xs">.env.local</code> and paste
              the credentials.
            </p>
          </li>
          <li className="rounded-2xl border border-white/10 bg-black/40 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-white/50">Step 04</p>
            <p className="mt-1 text-sm">Restart the dev server. Current status:</p>
            <ul className="mt-2 space-y-1.5">
              {checks.map((check) => (
                <li key={check.key} className="flex items-center gap-2 text-xs">
                  <span
                    className={`inline-flex size-4 items-center justify-center rounded-full ${
                      check.configured ? "bg-white text-black" : "bg-white/15 text-white/70"
                    }`}
                  >
                    {check.configured ? <Check className="size-2.5" /> : <Copy className="size-2.5" />}
                  </span>
                  <code className="font-mono text-white/70">{check.key}</code>
                </li>
              ))}
            </ul>
          </li>
        </ol>
      </div>
    </section>
  );
}
