"use server";

import { revalidatePath } from "next/cache";

import { signIn, signOut } from "@/lib/auth";
import { invalidate } from "@/lib/cache";
import { getSession } from "@/lib/session";

/**
 * Start the GitHub OAuth flow. The GitHub access token is exchanged
 * server-side and stored only inside an encrypted HTTP-only cookie.
 */
export async function connectWithGitHub(): Promise<void> {
  await signIn("github", { redirectTo: "/wrapped" });
}

export async function disconnect(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

/** Drop cached analytics so the next view refetches from GitHub. */
export async function refreshWrappedData(): Promise<void> {
  const session = await getSession();
  if (session) {
    invalidate(`raw:${session.login}:`);
  }
  revalidatePath("/wrapped");
  revalidatePath("/dashboard");
}
