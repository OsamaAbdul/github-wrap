import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user: {
      /** GitHub login (handle), e.g. "octocat" */
      login: string;
    } & DefaultSession["user"];
  }

  interface User {
    login?: string;
  }

  interface Profile {
    login?: string;
    id?: number;
    avatar_url?: string;
    name?: string | null;
    email?: string | null;
  }
}

// `next-auth/jwt` re-exports the interface from `@auth/core/jwt` — that is
// where the augmentation has to land.
declare module "@auth/core/jwt" {
  interface JWT {
    accessToken?: string;
    login?: string;
  }
}
