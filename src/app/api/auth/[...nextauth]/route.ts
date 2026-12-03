import type { NextRequest } from "next/server";
import { connection } from "next/server";

import { handlers } from "@/lib/auth";

/**
 * Auth.js route handler.
 * `connection()` marks the route as request-time rendering, which is required
 * by Cache Components (`cacheComponents: true`) since the handlers read cookies.
 */

async function GET(req: NextRequest) {
  await connection();
  return handlers.GET(req);
}

async function POST(req: NextRequest) {
  await connection();
  return handlers.POST(req);
}

export { GET, POST };
