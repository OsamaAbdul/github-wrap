/**
 * Centralised access to environment configuration.
 * Everything here is server-side only — tokens never reach the client bundle.
 */

/** True when a GitHub OAuth App has been configured. */
export function isGitHubOAuthConfigured(): boolean {
  return Boolean(
    process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET,
  );
}

/**
 * Scopes requested from GitHub. Kept minimal by default:
 * - `read:user`  → profile + account metadata
 * - `user:email` → primary email
 * Add `repo` to include private-repository activity.
 */
export function getGitHubScopes(): string {
  return (process.env.GITHUB_SCOPES ?? "read:user user:email").trim();
}

/** Public base URL used for OAuth callbacks and share links. */
export function getAppUrl(): string {
  const explicit = process.env.AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  // Vercel provides the deployment host automatically.
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

/** Human readable summary used by the setup checklist page. */
export type SetupCheck = {
  key: string;
  label: string;
  configured: boolean;
  hint: string;
};

export function getSetupChecks(): SetupCheck[] {
  return [
    {
      key: "AUTH_GITHUB_ID",
      label: "GitHub OAuth client ID",
      configured: Boolean(process.env.AUTH_GITHUB_ID),
      hint: "GitHub → Settings → Developer settings → OAuth Apps → Client ID",
    },
    {
      key: "AUTH_GITHUB_SECRET",
      label: "GitHub OAuth client secret",
      configured: Boolean(process.env.AUTH_GITHUB_SECRET),
      hint: "Generated inside the same OAuth App",
    },
    {
      key: "AUTH_SECRET",
      label: "Auth.js signing secret",
      configured: Boolean(process.env.AUTH_SECRET),
      hint: "openssl rand -base64 32",
    },
  ];
}

export function isFullyConfigured(): boolean {
  return getSetupChecks().every((check) => check.configured);
}
