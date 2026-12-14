"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { idSchema } from "@/lib/validation";

export async function declineFriendRequestAction(friendshipId: string) {
  const session = await getSession();
  if (!session) return { error: "Non authentifié" };

  const parsed = idSchema.safeParse(friendshipId);
  if (!parsed.success) return { error: "Demande introuvable" };

  if (!(await rateLimit("friendAction", session.user.id))) return { error: RATE_LIMIT_MESSAGE };

  const friendship = await prisma.friendship.findUnique({
    where: { id: parsed.data },
  });

  if (!friendship) return { error: "Demande introuvable" };
  if (friendship.receiverId !== session.user.id) return { error: "Non autorisé" };
  if (friendship.status !== "PENDING") return { error: "Demande déjà traitée" };

  await prisma.friendship.update({
    where: { id: friendship.id },
    data: { status: "DECLINED" },
  });
  return { success: true };
}
