import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";

/**
 * Export des données personnelles (droit d'accès et à la portabilité,
 * art. 15 et 20 RGPD) au format JSON.
 */
export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
  }

  if (!(await rateLimit("dataExport", session.user.id))) {
    return NextResponse.json({ message: RATE_LIMIT_MESSAGE }, { status: 429 });
  }

  const userId = session.user.id;

  const [user, caught, friendships] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        emailVerified: true,
        name: true,
        image: true,
        createdAt: true,
        updatedAt: true,
        termsAcceptedAt: true,
        role: true,
        hunterName: true,
        birthDay: true,
        birthMonth: true,
        pronouns: true,
        country: true,
        biography: true,
        favoritePokemonId: true,
        favoriteRegion: true,
        favoriteGame: true,
        emailPrivate: true,
        showFavoritePokemon: true,
        showFavoriteRegion: true,
        showFavoriteGame: true,
        avatar: true,
        avatarBackground: true,
        shinydexDesign: true,
        onboardingCompleted: true,
        accounts: { select: { providerId: true, createdAt: true } },
        sessions: {
          select: { createdAt: true, expiresAt: true, ipAddress: true, userAgent: true },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.caughtPokemon.findMany({
      where: { userId },
      select: { pokemonId: true, caughtAt: true },
      orderBy: { caughtAt: "asc" },
    }),
    prisma.friendship.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      select: {
        status: true,
        createdAt: true,
        updatedAt: true,
        senderId: true,
        sender: { select: { hunterName: true } },
        receiver: { select: { hunterName: true } },
      },
    }),
  ]);

  if (!user) {
    return NextResponse.json({ message: "Compte introuvable" }, { status: 404 });
  }

  const { accounts, sessions, ...profile } = user;

  const data = {
    exportedAt: new Date().toISOString(),
    profile,
    linkedAccounts: accounts,
    sessions,
    collection: caught,
    friendships: friendships.map((f) => ({
      direction: f.senderId === userId ? "sent" : "received",
      trainer: f.senderId === userId ? f.receiver.hunterName : f.sender.hunterName,
      status: f.status,
      createdAt: f.createdAt,
      updatedAt: f.updatedAt,
    })),
  };

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="shinydex-mes-donnees-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
