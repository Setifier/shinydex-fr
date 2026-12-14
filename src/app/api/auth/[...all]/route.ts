import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { NextRequest, NextResponse } from "next/server";
import { rateLimit, RATE_LIMIT_MESSAGE, type RateLimitName } from "@/lib/rate-limit";
import { getIpFromHeaders } from "@/lib/request";

/**
 * Limites appliquées aux appels HTTP directs vers l'API d'authentification.
 * Les Server Actions appliquent leurs propres limites (voir src/actions).
 */
const RATE_LIMITED_PATHS: Record<string, { limiter: RateLimitName; keyFrom: "ip" | "body-email" }> = {
  "/sign-in/email": { limiter: "signIn", keyFrom: "ip" },
  "/sign-up/email": { limiter: "signUp", keyFrom: "ip" },
  "/sign-in/social": { limiter: "socialSignIn", keyFrom: "ip" },
  "/request-password-reset": { limiter: "passwordResetRequest", keyFrom: "body-email" },
  "/forget-password": { limiter: "passwordResetRequest", keyFrom: "body-email" },
  "/reset-password": { limiter: "passwordReset", keyFrom: "ip" },
  "/send-verification-email": { limiter: "verificationEmail", keyFrom: "body-email" },
};

async function getRateLimitKey(req: NextRequest, keyFrom: "ip" | "body-email"): Promise<string> {
  if (keyFrom === "body-email") {
    try {
      const body = await req.clone().json();
      if (typeof body?.email === "string" && body.email) return body.email;
    } catch {
      // Corps illisible : repli sur l'IP
    }
  }
  return getIpFromHeaders(req.headers);
}

const handler = toNextJsHandler(auth);

export const GET = handler.GET;

export async function POST(req: NextRequest) {
  // Normalise le chemin (les doubles slashs ne doivent pas contourner les limites)
  const authPath = new URL(req.url).pathname.replace(/\/{2,}/g, "/").replace(/^\/api\/auth/, "");

  const config = RATE_LIMITED_PATHS[authPath];
  if (config) {
    const key = await getRateLimitKey(req, config.keyFrom);
    if (!(await rateLimit(config.limiter, key))) {
      return NextResponse.json({ message: RATE_LIMIT_MESSAGE }, { status: 429 });
    }
  }

  return handler.POST(req);
}

export async function OPTIONS(req: NextRequest) {
  return auth.handler(req);
}
