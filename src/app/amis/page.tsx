import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAllRegions, getRegionalForms } from "@/lib/pokemon-data";
import {
  FriendsPageClient,
  type FriendData,
  type PendingRequest,
} from "@/components/friends/friends-page-client";

function getTotalCount() {
  const regionTotal = getAllRegions().reduce((acc, r) => acc + r.pokemons.length, 0);
  const formTotal   = getRegionalForms().reduce((acc, f) => acc + f.pokemons.length, 0);
  return regionTotal + formTotal;
}

export default async function AmisPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/auth/login");

  const total = getTotalCount();
  const me = session.user.id;

  // Amis acceptés
  const friendships = await prisma.friendship.findMany({
    where: {
      status: "ACCEPTED",
      OR: [{ senderId: me }, { receiverId: me }],
    },
    include: {
      sender: {
        select: {
          id: true,
          hunterName: true,
          avatar: true,
          avatarBackground: true,
          role: true,
          _count: { select: { caughtPokemon: true } },
        },
      },
      receiver: {
        select: {
          id: true,
          hunterName: true,
          avatar: true,
          avatarBackground: true,
          role: true,
          _count: { select: { caughtPokemon: true } },
        },
      },
    },
  });

  const friends: FriendData[] = friendships.map((f) => {
    const friend = f.senderId === me ? f.receiver : f.sender;
    return {
      friendshipId: f.id,
      userId: friend.id,
      hunterName: friend.hunterName ?? "",
      avatar: friend.avatar ?? "/avatars/serena.png",
      avatarBackground: friend.avatarBackground ?? "#1e293b",
      role: friend.role,
      caughtCount: friend._count.caughtPokemon,
      total,
    };
  });

  // Demandes reçues en attente
  const pendingRaw = await prisma.friendship.findMany({
    where: { receiverId: me, status: "PENDING" },
    include: {
      sender: {
        select: {
          id: true,
          hunterName: true,
          avatar: true,
          avatarBackground: true,
          role: true,
          _count: { select: { caughtPokemon: true } },
        },
      },
    },
  });

  const pendingRequests: PendingRequest[] = pendingRaw.map((f) => ({
    friendshipId: f.id,
    senderId: f.sender.id,
    senderHunterName: f.sender.hunterName ?? "",
    senderAvatar: f.sender.avatar ?? "/avatars/serena.png",
    senderAvatarBackground: f.sender.avatarBackground ?? "#1e293b",
    senderRole: f.sender.role,
    senderCaughtCount: f.sender._count.caughtPokemon,
    total,
  }));

  return (
    <FriendsPageClient
      friends={friends}
      pendingRequests={pendingRequests}
      total={total}
    />
  );
}
