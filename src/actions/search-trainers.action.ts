"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";

export type TrainerSearchResult = {
  id: string;
  hunterName: string;
  avatar: string;
  avatarBackground: string;
  role: string;
  caughtCount: number;
  friendshipId: string | null;
  friendshipStatus: string | null;
  isSender: boolean;
};

export async function searchTrainersAction(query: string): Promise<TrainerSearchResult[]> {
  const session = await getSession();
  if (!session) return [];

  if (typeof query !== "string") return [];
  const q = query.trim();
  if (q.length < 2 || q.length > 30) return [];

  if (!(await rateLimit("search", session.user.id))) return [];

  const users = await prisma.user.findMany({
    where: {
      hunterName: { contains: q, mode: "insensitive" },
      onboardingCompleted: true,
      id: { not: session.user.id },
    },
    select: {
      id: true,
      hunterName: true,
      avatar: true,
      avatarBackground: true,
      role: true,
      _count: { select: { caughtPokemon: true } },
      sentFriendRequests: {
        where: { receiverId: session.user.id },
        select: { id: true, status: true },
      },
      receivedFriendRequests: {
        where: { senderId: session.user.id },
        select: { id: true, status: true },
      },
    },
    take: 10,
  });

  return users.map((u) => {
    const asSender   = u.receivedFriendRequests[0] ?? null;
    const asReceiver = u.sentFriendRequests[0] ?? null;
    const friendship = asSender ?? asReceiver;

    return {
      id: u.id,
      hunterName: u.hunterName ?? "",
      avatar: u.avatar ?? "/avatars/serena.png",
      avatarBackground: u.avatarBackground ?? "#1e293b",
      role: u.role,
      caughtCount: u._count.caughtPokemon,
      friendshipId: friendship?.id ?? null,
      friendshipStatus: friendship?.status ?? null,
      isSender: !!asSender,
    };
  });
}
