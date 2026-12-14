"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { verifyPassword } from "@/lib/argon2";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";

/**
 * Suppression définitive du compte (droit à l'effacement, art. 17 RGPD).
 * Supprime l'utilisateur et, en cascade : sessions, comptes liés,
 * collection, demandes et liens d'amitié.
 */
export async function deleteAccountAction(input: { confirmation: string; password?: string }) {
  const session = await getSession();
  if (!session) return { error: "Non authentifié" };

  if (!(await rateLimit("accountDelete", session.user.id))) return { error: RATE_LIMIT_MESSAGE };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      hunterName: true,
      accounts: { select: { providerId: true, password: true } },
    },
  });
  if (!user) return { error: "Compte introuvable" };

  const expected = user.hunterName ?? user.email;
  if (typeof input?.confirmation !== "string" || input.confirmation.trim() !== expected) {
    return { error: "La confirmation ne correspond pas." };
  }

  const credential = user.accounts.find((a) => a.providerId === "credential" && a.password);
  if (credential?.password) {
    const password = input.password;
    if (typeof password !== "string" || !password || password.length > 128) {
      return { error: "Mot de passe requis pour confirmer la suppression." };
    }
    const valid = await verifyPassword({ password, hash: credential.password });
    if (!valid) return { error: "Mot de passe incorrect." };
  }

  try {
    // Invalide la session et supprime le cookie avant l'effacement
    await auth.api.signOut({ headers: await headers() });
  } catch {
    // La suppression en cascade invalide de toute façon les sessions
  }

  try {
    await prisma.$transaction([
      prisma.verification.deleteMany({ where: { identifier: user.email } }),
      prisma.user.delete({ where: { id: user.id } }),
    ]);
  } catch (error) {
    console.error("[delete-account]", error);
    return { error: "La suppression a échoué. Réessayez ou contactez le support." };
  }

  return { success: true };
}
