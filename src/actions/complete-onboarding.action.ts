"use server";

import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function completeOnboardingAction() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Non authentifié" };

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { hunterName: true, birthDay: true, birthMonth: true },
  });

  if (!dbUser?.hunterName || !dbUser?.birthDay || !dbUser?.birthMonth) {
    return { error: "L'étape 1 (identité) doit être complétée avant de finaliser votre compte." };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { onboardingCompleted: true },
    });
    const cookieStore = await cookies();
    cookieStore.delete("onboarding_step");
    return { success: true };
  } catch {
    return { error: "Erreur lors de la finalisation" };
  }
}
