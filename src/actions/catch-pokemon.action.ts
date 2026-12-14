"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { pokemonIdSchema } from "@/lib/validation";

export async function catchPokemonAction(pokemonId: string) {
  const session = await getSession();
  if (!session) return { error: "Non authentifié" };

  const parsed = pokemonIdSchema.safeParse(pokemonId);
  if (!parsed.success) return { error: "Pokémon invalide" };

  if (!(await rateLimit("mutation", session.user.id))) return { error: RATE_LIMIT_MESSAGE };

  await prisma.caughtPokemon.createMany({
    data: [{ userId: session.user.id, pokemonId: parsed.data }],
    skipDuplicates: true,
  });
  return { success: true };
}
