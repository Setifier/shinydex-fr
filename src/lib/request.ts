import { headers } from "next/headers";

/**
 * Normalise une IP pour le rate limiting.
 * Les adresses IPv6 sont regroupées par préfixe /64 : un même client
 * dispose généralement de tout le bloc et pourrait sinon contourner
 * les limites en changeant d'adresse.
 */
export function normalizeIp(ip: string): string {
  const trimmed = ip.trim();
  if (!trimmed.includes(":")) return trimmed;
  // IPv4 mappée en IPv6 (::ffff:1.2.3.4)
  const mapped = trimmed.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return mapped[1];
  const [head] = trimmed.split("::");
  const groups = head.split(":").filter(Boolean);
  return `${groups.slice(0, 4).join(":")}::/64`;
}

export function getIpFromHeaders(h: Headers): string {
  const forwarded = h.get("x-forwarded-for")?.split(",")[0];
  const ip = forwarded || h.get("x-real-ip") || "unknown";
  return normalizeIp(ip);
}

/** IP du client courant (Server Actions / Server Components) */
export async function getClientIp(): Promise<string> {
  return getIpFromHeaders(await headers());
}
