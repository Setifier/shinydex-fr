"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { firstError, pokemonIdSchema, shinydexDesignSchema } from "@/lib/validation";

const schema = z.object({
  shinydexDesign: shinydexDesignSchema,
  pokemonIds: z.array(pokemonIdSchema).max(3000),
});

export async function onboardingStep4Action(data: z.input<typeof schema>) {
  const session = await getSession();
  if (!session) return { error: "Non authentifié" };

  const parsed = schema.safeParse(data);
  if (!parsed.success) return { error: firstError(parsed.error) };

  if (!(await rateLimit("mutation", session.user.id))) return { error: RATE_LIMIT_MESSAGE };

  const { shinydexDesign } = parsed.data;
  const pokemonIds = [...new Set(parsed.data.pokemonIds)];

  try {
    await prisma.$transaction([
      prisma.user.update({
        where: { id: session.user.id },
        data: { shinydexDesign },
      }),
      ...(pokemonIds.length > 0
        ? [
            prisma.caughtPokemon.createMany({
              data: pokemonIds.map((pokemonId) => ({
                userId: session.user.id,
                pokemonId,
              })),
              skipDuplicates: true,
            }),
          ]
        : []),
    ]);
    return { success: true };
  } catch {
    return { error: "Erreur lors de la sauvegarde" };
  }
}
