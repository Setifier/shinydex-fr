import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Shield, Star, Users } from "lucide-react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { UserAvatar } from "@/components/avatar/user-avatar";
import { FriendshipButton } from "@/components/public-profile/friendship-button";
import {
  PublicProfileStats,
  type ProfileSectionData,
} from "@/components/public-profile/public-profile-stats";
import { BIO_PHRASES } from "@/lib/bio-phrases";
import { COUNTRIES, getFlagUrl, getFlagSrcSet } from "@/lib/countries";
import { POKEMON_GAMES } from "@/lib/pokemon-games";
import {
  getPokemonById,
  getImagePath,
  getAllRegions,
  getRegionalForms,
} from "@/lib/pokemon-data";
import { DEFAULT_AVATAR } from "@/lib/avatars";
import { getRegionLabel } from "@/lib/regions";
import { getPronounsLabel } from "@/lib/pronouns";

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  USER:      { label: "Dresseur",    color: "bg-slate-700/60 text-slate-300 border-slate-600/40" },
  EDITOR:    { label: "Éditeur",     color: "bg-blue-900/40 text-blue-300 border-blue-600/40" },
  MODERATOR: { label: "Modérateur",  color: "bg-purple-900/40 text-purple-300 border-purple-600/40" },
  STAR:      { label: "Vedette",     color: "bg-yellow-900/40 text-yellow-300 border-yellow-600/40" },
  ADMIN:     { label: "Admin",       color: "bg-red-900/40 text-red-300 border-red-600/40" },
};

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  Acier:    { bg: "#B7B7CE", text: "#2a2a3a" },
  Combat:   { bg: "#C03028", text: "#fff"    },
  Dragon:   { bg: "#6F35FC", text: "#fff"    },
  Eau:      { bg: "#6390F0", text: "#fff"    },
  Électrik: { bg: "#F7D02C", text: "#2a2000" },
  Fée:      { bg: "#D685AD", text: "#fff"    },
  Feu:      { bg: "#EE8130", text: "#fff"    },
  Glace:    { bg: "#96D9D6", text: "#1a2a2a" },
  Insecte:  { bg: "#A6B91A", text: "#1a2200" },
  Normal:   { bg: "#A8A77A", text: "#1a1a00" },
  Plante:   { bg: "#7AC74C", text: "#0a2000" },
  Poison:   { bg: "#A33EA1", text: "#fff"    },
  Psy:      { bg: "#F95587", text: "#fff"    },
  Roche:    { bg: "#B6A136", text: "#1a1a00" },
  Sol:      { bg: "#E2BF65", text: "#1a1000" },
  Spectre:  { bg: "#735797", text: "#fff"    },
  Ténèbres: { bg: "#705746", text: "#fff"    },
  Vol:      { bg: "#A98FF3", text: "#1a0a3a" },
};

const FORM_NAMES: Record<string, string> = {
  ALOLA: "FORMES D'ALOLA", GALAR: "FORMES DE GALAR",
  HISUI: "FORMES DE HISUI", PALDEA: "FORMES DE PALDEA",
};

function getTotalCount() {
  const regionTotal = getAllRegions().reduce((acc, r) => acc + r.pokemons.length, 0);
  const formTotal   = getRegionalForms().reduce((acc, f) => acc + f.pokemons.length, 0);
  return regionTotal + formTotal;
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ hunterName: string }>;
}) {
  const { hunterName: rawHunterName } = await params;
  const hunterName = decodeURIComponent(rawHunterName);
  if (hunterName.length > 30) notFound();

  // Récupérer le profil public (insensible à la casse : /dresseur/sacha = /dresseur/Sacha)
  const profileUser = await prisma.user.findFirst({
    where: {
      hunterName: { equals: hunterName, mode: "insensitive" },
      onboardingCompleted: true,
    },
    select: {
      id: true,
      hunterName: true,
      avatar: true,
      avatarBackground: true,
      biography: true,
      pronouns: true,
      country: true,
      favoritePokemonId: true,
      favoriteRegion: true,
      favoriteGame: true,
      showFavoritePokemon: true,
      showFavoriteRegion: true,
      showFavoriteGame: true,
      role: true,
      createdAt: true,
      birthDay: true,
      birthMonth: true,
    },
  });

  if (!profileUser) notFound();

  // Pokémon capturés + nombre d'amis du propriétaire
  const [ownerCaught, friendCount] = await Promise.all([
    prisma.caughtPokemon.findMany({
      where: { userId: profileUser.id },
      select: { pokemonId: true },
    }),
    prisma.friendship.count({
      where: {
        status: "ACCEPTED",
        OR: [{ senderId: profileUser.id }, { receiverId: profileUser.id }],
      },
    }),
  ]);
  const ownerCaughtIds = ownerCaught.map((c) => c.pokemonId);

  // Session du visiteur (optionnelle — page publique)
  let viewerCaughtIds: string[] | null = null;
  let isOwnProfile = false;
  let viewerId: string | null = null;
  let friendshipId: string | null = null;
  type FriendshipStatus = "NONE" | "PENDING_SENT" | "PENDING_RECEIVED" | "ACCEPTED";
  let friendshipStatus: FriendshipStatus = "NONE";

  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session) {
      isOwnProfile = session.user.id === profileUser.id;
      viewerId = session.user.id;
      if (!isOwnProfile) {
        const [viewerCaught, friendship] = await Promise.all([
          prisma.caughtPokemon.findMany({
            where: { userId: session.user.id },
            select: { pokemonId: true },
          }),
          prisma.friendship.findFirst({
            where: {
              OR: [
                { senderId: session.user.id, receiverId: profileUser.id },
                { senderId: profileUser.id, receiverId: session.user.id },
              ],
            },
          }),
        ]);
        viewerCaughtIds = viewerCaught.map((c) => c.pokemonId);

        if (friendship) {
          friendshipId = friendship.id;
          if (friendship.status === "ACCEPTED") {
            friendshipStatus = "ACCEPTED";
          } else if (friendship.status === "PENDING") {
            friendshipStatus = friendship.senderId === session.user.id
              ? "PENDING_SENT"
              : "PENDING_RECEIVED";
          }
        }
      }
    }
  } catch {
    // Pas de session — page publique, on continue
  }

  // Calculs globaux
  const total       = getTotalCount();
  const caughtCount = ownerCaughtIds.length;
  const pct         = total > 0 ? Math.round((caughtCount / total) * 100) : 0;

  const avatar   = profileUser.avatar ?? DEFAULT_AVATAR;
  const avatarBg = profileUser.avatarBackground ?? "#1e293b";
  const roleInfo = ROLE_LABELS[profileUser.role ?? "USER"] ?? ROLE_LABELS.USER;

  const memberSince = new Intl.DateTimeFormat("fr-FR", {
    month: "long", year: "numeric",
  }).format(profileUser.createdAt);

  const MONTHS_FR = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  const birthday = (profileUser.birthDay && profileUser.birthMonth)
    ? `${profileUser.birthDay} ${MONTHS_FR[profileUser.birthMonth - 1]}`
    : null;

  const bioPhrases = (profileUser.biography ?? [])
    .map((id) => BIO_PHRASES.find((p) => p.id === id)?.text)
    .filter((t): t is string => !!t);

  const countryData = profileUser.country
    ? COUNTRIES.find((c) => c.code === profileUser.country) ?? null
    : null;

  // Sections pour les stats (régions + formes régionales)
  const caughtIdSet = new Set(ownerCaughtIds);
  const sections: ProfileSectionData[] = [
    ...getAllRegions().map((r) => {
      const name    = r.region.replace(/^\d+[bB]?\s*-\s*/, "");
      const caught  = r.pokemons.filter((p) => caughtIdSet.has(p.id)).length;
      const tot     = r.pokemons.length;
      return {
        key: r.region,
        name,
        type: "region" as const,
        pokemons: r.pokemons.map((p) => ({ id: p.id, name: p.name, imagePath: getImagePath(p.image), types: p.types as string[] })),
        ownerCaught: caught,
        total: tot,
        ownerPct: tot > 0 ? Math.round((caught / tot) * 100) : 0,
      };
    }),
    ...getRegionalForms().map((f) => {
      const name   = FORM_NAMES[f.form] ?? f.form;
      const caught = f.pokemons.filter((p) => caughtIdSet.has(p.id)).length;
      const tot    = f.pokemons.length;
      return {
        key: f.form,
        name,
        type: "form" as const,
        pokemons: f.pokemons.map((p) => ({ id: p.id, name: p.name, imagePath: getImagePath(p.image), types: p.types as string[] })),
        ownerCaught: caught,
        total: tot,
        ownerPct: tot > 0 ? Math.round((caught / tot) * 100) : 0,
      };
    }),
  ];

  // Favori Pokémon
  const favPokemonRaw = profileUser.favoritePokemonId ? getPokemonById(profileUser.favoritePokemonId) : null;
  const favPokemon    = favPokemonRaw
    ? { id: favPokemonRaw.id, name: favPokemonRaw.name, imagePath: getImagePath(favPokemonRaw.image), types: favPokemonRaw.types as string[] }
    : null;

  const regionLabel = getRegionLabel(profileUser.favoriteRegion);
  const pronounsLabel = getPronounsLabel(profileUser.pronouns);

  const gameLabel = profileUser.favoriteGame
    ? (POKEMON_GAMES.find((g) => g.id === profileUser.favoriteGame)?.name ?? null)
    : null;

  const viewerCaughtCount = viewerCaughtIds ? viewerCaughtIds.length : null;

  return (
    <div className="min-h-screen px-4 py-16">
      <div className="mx-auto max-w-xl space-y-10">

        {/* ── Identité ─────────────────────────────────── */}
        <div className="flex flex-col items-center gap-6 text-center">
          <UserAvatar avatar={avatar} background={avatarBg} size="2xl" />

          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-heading tracking-tight">
                {profileUser.hunterName}
              </h1>
              {pronounsLabel && (
                <p className="text-sm text-muted-foreground mt-0.5">{pronounsLabel}</p>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold border ${roleInfo.color}`}>
                {profileUser.role === "ADMIN" && <Shield className="size-3.5" />}
                {profileUser.role === "STAR"  && <Star   className="size-3.5 fill-current" />}
                {roleInfo.label}
              </span>

              {countryData && (
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-muted/60 border border-border/50 text-muted-foreground">
                  <img
                    src={getFlagUrl(countryData.code, 20)}
                    srcSet={getFlagSrcSet(countryData.code)}
                    alt={countryData.code}
                    width={16}
                    height={12}
                    className="rounded-[2px] object-cover shrink-0"
                  />
                  {countryData.name}
                </span>
              )}

              {friendCount > 0 && (
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-muted/60 border border-border/50 text-muted-foreground">
                  <Users className="size-3.5" />
                  {friendCount} ami{friendCount > 1 ? "s" : ""}
                </span>
              )}
            </div>

            {birthday && (
              <p className="text-sm text-muted-foreground">Né(e) le {birthday}</p>
            )}
            <p className="text-xs text-muted-foreground">Membre depuis {memberSince}</p>

            {/* Bouton ami — visible uniquement si visiteur connecté et pas son propre profil */}
            {viewerId && !isOwnProfile && (
              <div className="flex justify-center pt-1">
                <FriendshipButton
                  targetUserId={profileUser.id}
                  friendshipId={friendshipId}
                  initialStatus={friendshipStatus}
                />
              </div>
            )}
          </div>
        </div>

        {/* ── Biographie ───────────────────────────────── */}
        {bioPhrases.length > 0 && (
          <div className="space-y-5 px-2">
            {bioPhrases.map((text, i) => (
              <div
                key={i}
                className={`relative px-6 py-4 rounded-3xl border-2 border-foreground/80 bg-card text-foreground font-medium text-sm leading-relaxed
                  shadow-[4px_4px_0px_0px_rgba(0,0,0,0.7)]
                  ${i % 2 === 0 ? "ml-2 mr-8 rounded-tl-sm" : "ml-8 mr-2 rounded-tr-sm"}`}
              >
                <span
                  className={`absolute bottom-[-18px] w-4 h-4 border-b-2 border-foreground/80
                    ${i % 2 === 0
                      ? "left-6 border-l-2 [clip-path:polygon(0_0,100%_0,0_100%)] bg-card"
                      : "right-6 border-r-2 [clip-path:polygon(0_0,100%_0,100%_100%)] bg-card"
                    }`}
                />
                {text}
              </div>
            ))}
          </div>
        )}

        {/* ── Collection + Stats cliquables ────────────── */}
        <div className="px-2 space-y-4">
          <PublicProfileStats
            caughtCount={caughtCount}
            total={total}
            pct={pct}
            sections={sections}
            ownerCaughtIds={ownerCaughtIds}
            viewerCaughtIds={viewerCaughtIds}
            viewerCaughtCount={viewerCaughtCount}
            hunterName={profileUser.hunterName ?? hunterName}
          />
        </div>

        {/* ── Favoris ──────────────────────────────────── */}
        {(favPokemon && profileUser.showFavoritePokemon) || (regionLabel && profileUser.showFavoriteRegion) || (gameLabel && profileUser.showFavoriteGame) ? (
          <div className="px-2 grid sm:grid-cols-2 gap-4">
            {/* Pokémon favori */}
            {favPokemon && profileUser.showFavoritePokemon && (
              <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/20 border border-border/30">
                <div
                  className="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden"
                  style={{ background: "linear-gradient(135deg, rgba(57,154,180,0.15), rgba(53,190,124,0.10))" }}
                >
                  <Image src={favPokemon.imagePath} alt={favPokemon.name} fill className="object-contain p-1" sizes="80px" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-0.5">Pokémon favori</p>
                  <p className="text-base font-semibold text-foreground leading-tight">{favPokemon.name}</p>
                  <p className="text-xs text-muted-foreground mb-1.5">#{favPokemon.id.split("-")[0].padStart(4, "0")}</p>
                  <div className="flex gap-1 flex-wrap">
                    {favPokemon.types.map((t) => {
                      const colors = TYPE_COLORS[t] ?? { bg: "#888", text: "#fff" };
                      return (
                        <span
                          key={t}
                          className="inline-block px-2 py-0.5 rounded text-[10px] font-bold leading-tight"
                          style={{ background: colors.bg, color: colors.text }}
                        >
                          {t}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Région + Jeu */}
            <div className="space-y-3">
              {regionLabel && profileUser.showFavoriteRegion && (
                <div className="p-3 rounded-xl bg-muted/20 border border-border/30">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Région favorite</p>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{regionLabel}</p>
                </div>
              )}
              {gameLabel && profileUser.showFavoriteGame && (
                <div className="p-3 rounded-xl bg-muted/20 border border-border/30">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Jeu favori</p>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{gameLabel}</p>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* Lien Shinydex perso si c'est son propre profil */}
        {isOwnProfile && (
          <div className="px-2 pt-2 border-t border-border/40">
            <Link
              href="/shinydex/perso"
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline underline-offset-2"
            >
              Ouvrir mon Shinydex
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
