"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function sendFriendRequestAction(targetUserId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Non authentifié" };

  const me = session.user.id;
  if (me === targetUserId) return { error: "Impossible de s'ajouter soi-même" };

  // Vérifier si une relation existe déjà dans les deux sens
  const existing = await prisma.friendship.findFirst({
    where: {
      OR: [
        { senderId: me, receiverId: targetUserId },
        { senderId: targetUserId, receiverId: me },
      ],
    },
  });

  if (existing) {
    if (existing.status === "ACCEPTED") return { error: "Déjà amis" };
    if (existing.status === "PENDING")  return { error: "Demande déjà envoyée" };
    // DECLINED — on réactive
    await prisma.friendship.update({
      where: { id: existing.id },
      data: { status: "PENDING", senderId: me, receiverId: targetUserId },
    });
    return { success: true };
  }

  await prisma.friendship.create({
    data: { senderId: me, receiverId: targetUserId },
  });
  return { success: true };
}
