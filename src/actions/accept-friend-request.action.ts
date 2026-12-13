"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function acceptFriendRequestAction(friendshipId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Non authentifié" };

  const friendship = await prisma.friendship.findUnique({
    where: { id: friendshipId },
  });

  if (!friendship) return { error: "Demande introuvable" };
  if (friendship.receiverId !== session.user.id) return { error: "Non autorisé" };
  if (friendship.status !== "PENDING") return { error: "Demande déjà traitée" };

  await prisma.friendship.update({
    where: { id: friendshipId },
    data: { status: "ACCEPTED" },
  });
  return { success: true };
}
