"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { formatHunterName, validateHunterName } from "@/lib/hunter-name-validation";

// Nombre de jours maximum par mois (29 pour février, année non connue)
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export async function onboardingStep1Action(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Non authentifié" };

  if (!(await rateLimit("mutation", session.user.id))) return { error: RATE_LIMIT_MESSAGE };

  const rawName = String(formData.get("hunterName") ?? "").trim();
  const hunterName = formatHunterName(rawName);
  const birthDay = Number(formData.get("birthDay"));
  const birthMonth = Number(formData.get("birthMonth"));
  const acceptTerms = formData.get("acceptTerms") === "on";

  const nameError = validateHunterName(hunterName);
  if (nameError) return { error: nameError };

  if (!Number.isInteger(birthMonth) || birthMonth < 1 || birthMonth > 12) {
    return { error: "Mois de naissance invalide" };
  }

  if (!Number.isInteger(birthDay) || birthDay < 1 || birthDay > DAYS_IN_MONTH[birthMonth - 1]) {
    return { error: "Jour de naissance invalide" };
  }

  if (!acceptTerms) {
    return { error: "Vous devez accepter les conditions d'utilisation et la politique de confidentialité." };
  }

  // Vérifier unicité du nom (case-insensitive)
  const nameTaken = await prisma.user.findFirst({
    where: {
      hunterName: { equals: hunterName, mode: "insensitive" },
      id: { not: session.user.id },
    },
    select: { id: true },
  });

  if (nameTaken) {
    return { error: "Ce nom est déjà utilisé par un autre collectionneur." };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { hunterName, birthDay, birthMonth, termsAcceptedAt: new Date() },
    });
    return { success: true };
  } catch {
    // Collision possible si deux comptes valident le même nom en même temps (contrainte unique)
    return { error: "Ce nom est déjà utilisé ou une erreur est survenue. Réessayez." };
  }
}
