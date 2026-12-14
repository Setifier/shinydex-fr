"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { idSchema } from "@/lib/validation";

export async function sendFriendRequestAction(targetUserId: string) {
  const session = await getSession();
  if (!session) return { error: "Non authentifié" };

  const parsed = idSchema.safeParse(targetUserId);
  if (!parsed.success) return { error: "Dresseur introuvable" };
  const target = parsed.data;

  const me = session.user.id;
  if (me === target) return { error: "Impossible de s'ajouter soi-même" };

  if (!(await rateLimit("friendRequest", me))) return { error: RATE_LIMIT_MESSAGE };

  const targetUser = await prisma.user.findUnique({
    where: { id: target },
    select: { onboardingCompleted: true },
  });
  if (!targetUser?.onboardingCompleted) return { error: "Dresseur introuvable" };

  // Vérifier si une relation existe déjà dans les deux sens
  const existing = await prisma.friendship.findFirst({
    where: {
      OR: [
        { senderId: me, receiverId: target },
        { senderId: target, receiverId: me },
      ],
    },
  });

  if (existing) {
    if (existing.status === "ACCEPTED") return { error: "Déjà amis" };
    if (existing.status === "PENDING") return { error: "Demande déjà envoyée" };
    // DECLINED — on réactive
    await prisma.friendship.update({
      where: { id: existing.id },
      data: { status: "PENDING", senderId: me, receiverId: target },
    });
    return { success: true };
  }

  await prisma.friendship.create({
    data: { senderId: me, receiverId: target },
  });
  return { success: true };
}
