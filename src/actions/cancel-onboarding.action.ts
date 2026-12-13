"use server";

import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_AVATAR } from "@/lib/avatars";
import { DEFAULT_AVATAR_BACKGROUND } from "@/lib/avatar-backgrounds";

export async function cancelOnboardingAction() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Non authentifié" };

  try {
    await prisma.caughtPokemon.deleteMany({ where: { userId: session.user.id } });

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        hunterName: null,
        birthDay: null,
        birthMonth: null,
        favoritePokemonId: null,
        favoriteRegion: null,
        avatar: DEFAULT_AVATAR,
        avatarBackground: DEFAULT_AVATAR_BACKGROUND,
        shinydexDesign: "classic",
        onboardingCompleted: false,
      },
    });

    const cookieStore = await cookies();
    cookieStore.delete("onboarding_step");

    return { success: true };
  } catch {
    return { error: "Erreur lors de l'annulation" };
  }
}
