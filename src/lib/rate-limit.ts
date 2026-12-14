import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Duration = Parameters<typeof Ratelimit.slidingWindow>[1];

const LIMITS = {
  // Authentification
  signIn: { tokens: 5, window: "15 m" },
  signInEmail: { tokens: 10, window: "1 h" },
  signUp: { tokens: 3, window: "1 h" },
  socialSignIn: { tokens: 20, window: "15 m" },
  passwordResetRequest: { tokens: 3, window: "1 h" },
  passwordResetRequestIp: { tokens: 10, window: "1 h" },
  passwordReset: { tokens: 5, window: "15 m" },
  verificationEmail: { tokens: 3, window: "1 h" },
  // Compte
  accountDelete: { tokens: 5, window: "1 h" },
  dataExport: { tokens: 5, window: "1 h" },
  // Social
  friendRequest: { tokens: 20, window: "1 h" },
  friendAction: { tokens: 60, window: "1 h" },
  search: { tokens: 40, window: "1 m" },
  // Mutations courantes (capture, préférences…)
  mutation: { tokens: 120, window: "1 m" },
} satisfies Record<string, { tokens: number; window: Duration }>;

export type RateLimitName = keyof typeof LIMITS;

const isConfigured = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);

let redis: Redis | null = null;
const limiters = new Map<RateLimitName, Ratelimit>();
let warned = false;

function getLimiter(name: RateLimitName): Ratelimit | null {
  if (!isConfigured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Rate limiting non configuré : UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN sont requis en production."
      );
    }
    if (!warned) {
      console.warn("[rate-limit] Upstash non configuré : limites désactivées en développement.");
      warned = true;
    }
    return null;
  }

  let limiter = limiters.get(name);
  if (!limiter) {
    redis ??= new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
    const { tokens, window } = LIMITS[name];
    limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(tokens, window),
      prefix: `ratelimit:${name}`,
    });
    limiters.set(name, limiter);
  }
  return limiter;
}

/**
 * Vérifie une limite. En cas d'indisponibilité de Redis, la requête est
 * autorisée (fail-open) pour ne pas bloquer le site, et l'erreur est journalisée.
 */
export async function rateLimit(name: RateLimitName, key: string): Promise<boolean> {
  const limiter = getLimiter(name);
  if (!limiter) return true;
  try {
    const { success } = await limiter.limit(key.toLowerCase());
    return success;
  } catch (error) {
    console.error(`[rate-limit] Erreur Redis (${name})`, error);
    return true;
  }
}

export const RATE_LIMIT_MESSAGE = "Trop de tentatives. Réessayez dans quelques minutes.";
