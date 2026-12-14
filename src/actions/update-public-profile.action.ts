"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import {
  biographySchema,
  countryCodeSchema,
  firstError,
  gameIdSchema,
  pronounsSchema,
} from "@/lib/validation";

const schema = z.object({
  biography: biographySchema.optional(),
  pronouns: pronounsSchema.nullable().optional(),
  country: countryCodeSchema.nullable().optional(),
  emailPrivate: z.boolean().optional(),
  favoriteGame: gameIdSchema.nullable().optional(),
  showFavoritePokemon: z.boolean().optional(),
  showFavoriteRegion: z.boolean().optional(),
  showFavoriteGame: z.boolean().optional(),
});

export async function updatePublicProfileAction(data: z.input<typeof schema>) {
  const session = await getSession();
  if (!session) return { error: "Non authentifié" };

  const parsed = schema.safeParse(data);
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
