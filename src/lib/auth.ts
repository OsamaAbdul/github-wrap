import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

import { getGitHubScopes, isGitHubOAuthConfigured } from "@/lib/env";

/**
 * Auth.js v5 configuration.
 *
 * - JWT session strategy: no database required, the GitHub access token lives
 *   only inside an encrypted, HTTP-only cookie and is read server-side.
 * - Minimal OAuth scopes (see `GITHUB_SCOPES`); `repo` is only needed if the
 *   user wants private-repository activity included.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  pages: {
    signIn: "/",
    error: "/",
  },
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
      // Graceful degradation: without credentials NextAuth shows its own error,
      // while the landing page renders a guided setup checklist.
      allowDangerousEmailAccountLinking: false,
      authorization: {
        params: {
          scope: getGitHubScopes(),
        },
      },
      profile(profile) {
        return {
          id: String(profile.id),
          login: profile.login,
          name: profile.name ?? profile.login,
          email: profile.email ?? null,
          image: profile.avatar_url,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, account, profile }) {
      if (account) {
        token.accessToken = account.access_token;
      }
      if (profile && typeof profile === "object" && "login" in profile) {
        token.login = (profile as { login?: string }).login;
      }
      return token;
    },
    session({ session, token }) {
      // The raw access token is only ever exposed to server code via `auth()`.
      session.accessToken = token.accessToken;
      if (token.login) {
        session.user.login = token.login;
      }
      return session;
    },
  },
});

/** True when a GitHub OAuth App has been configured in the environment. */
export const githubOAuthReady = isGitHubOAuthConfigured();
