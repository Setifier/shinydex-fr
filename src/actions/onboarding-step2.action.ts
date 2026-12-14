"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { firstError, pokemonIdSchema, regionKeySchema } from "@/lib/validation";

const schema = z.object({
  favoritePokemonId: pokemonIdSchema.nullable(),
  favoriteRegion: regionKeySchema.nullable(),
});

export async function onboardingStep2Action(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Non authentifié" };

  const parsed = schema.safeParse({
    favoritePokemonId: formData.get("favoritePokemonId") || null,
    favoriteRegion: formData.get("favoriteRegion") || null,
  });
  if (!parsed.success) return { error: firstError(parsed.error) };

  if (!(await rateLimit("mutation", session.user.id))) return { error: RATE_LIMIT_MESSAGE };

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: parsed.data,
    });
    return { success: true };
  } catch {
    return { error: "Erreur lors de la sauvegarde" };
  }
}
