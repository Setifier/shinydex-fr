"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function removeFriendAction(friendshipId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Non authentifié" };

  const friendship = await prisma.friendship.findUnique({
    where: { id: friendshipId },
  });

  if (!friendship) return { error: "Relation introuvable" };
  if (friendship.senderId !== session.user.id && friendship.receiverId !== session.user.id) {
    return { error: "Non autorisé" };
  }

  await prisma.friendship.delete({ where: { id: friendshipId } });
  return { success: true };
}
