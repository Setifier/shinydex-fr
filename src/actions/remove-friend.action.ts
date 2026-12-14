"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { idSchema } from "@/lib/validation";

export async function removeFriendAction(friendshipId: string) {
  const session = await getSession();
  if (!session) return { error: "Non authentifié" };

  const parsed = idSchema.safeParse(friendshipId);
  if (!parsed.success) return { error: "Relation introuvable" };

  if (!(await rateLimit("friendAction", session.user.id))) return { error: RATE_LIMIT_MESSAGE };

  const friendship = await prisma.friendship.findUnique({
    where: { id: parsed.data },
  });

  if (!friendship) return { error: "Relation introuvable" };
  if (friendship.senderId !== session.user.id && friendship.receiverId !== session.user.id) {
    return { error: "Non autorisé" };
  }

  await prisma.friendship.delete({ where: { id: friendship.id } });
  return { success: true };
}
