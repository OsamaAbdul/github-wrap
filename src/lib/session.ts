import { redirect } from "next/navigation";
import { connection } from "next/server";

import { auth } from "@/lib/auth";

export type AppSession = {
  login: string;
  name: string | null;
  image: string | null;
  accessToken: string;
};

/**
 * Read the current session (request-time). Returns `null` when the visitor is
 * not authenticated or the session is missing a GitHub token.
 */
export async function getSession(): Promise<AppSession | null> {
  await connection();
  const session = await auth();
  const login = session?.user?.login;
  const accessToken = session?.accessToken;
  if (!login || !accessToken) return null;
  return {
    login,
    name: session.user?.name ?? null,
    image: session.user?.image ?? null,
    accessToken,
  };
}

/**
 * Guard for protected pages: redirects to the landing page when signed out.
 * Route handlers should use `getSession()` and return 401 instead.
 */
export async function requireSession(): Promise<AppSession> {
  const session = await getSession();
  if (!session) redirect("/?signin=required");
  return session;
}
