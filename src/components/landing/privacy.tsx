import { Cookie, Eye, Lock, ServerOff, ShieldCheck } from "lucide-react";

const POINTS = [
  {
    icon: Lock,
    title: "Tokens stay server-side",
    description:
      "Your GitHub access token lives in an encrypted, HTTP-only cookie and is only used for server-side API calls.",
  },
  {
    icon: Eye,
    title: "Minimal, read-only scopes",
    description:
      "We request read-only access to your profile and activity. Add `repo` only for private-repository activity.",
  },
  {
    icon: ServerOff,
    title: "Nothing is stored",
    description:
      "There is no database. Analytics are computed on demand and cached briefly in memory — nothing left behind.",
  },
  {
    icon: Cookie,
    title: "Share links carry only numbers",
    description:
      "Shared summaries contain the headline stats you publish — never tokens, e-mails or private repository names.",
  },
];

export function Privacy() {
  return (
    <section id="privacy" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="mb-12 text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-white">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Privacy by design
        </div>
        <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
          Your data is <span className="text-gradient">yours.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#a1a1a1] sm:text-lg">
          GitHub Wrapped reads your activity, computes your story and gets out of the way. You
          can revoke access at any time from your GitHub settings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {POINTS.map((point) => (
          <div
            key={point.title}
            className="glass rounded-3xl p-6 transition-all hover:border-white/25"
          >
            <div className="inline-block rounded-2xl border border-white/10 bg-black/40 p-3">
              <point.icon className="size-5 text-white" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-extrabold text-white">{point.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#a1a1a1]">{point.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
