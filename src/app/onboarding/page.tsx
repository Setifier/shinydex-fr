import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OnboardingFlow } from "./onboarding-flow";
import { DEFAULT_AVATAR } from "@/lib/avatars";
import { DEFAULT_AVATAR_BACKGROUND } from "@/lib/avatar-backgrounds";

export default async function OnboardingPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const cookieStore = await cookies();
  const stepRaw = cookieStore.get("onboarding_step")?.value;
  const cookieStep = stepRaw ? Math.min(Math.max(parseInt(stepRaw), 1), 4) : 1;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      hunterName: true,
      birthDay: true,
      birthMonth: true,
      favoritePokemonId: true,
      favoriteRegion: true,
      avatar: true,
      avatarBackground: true,
    },
  });

  // Si le cookie dit une étape avancée mais que l'étape 1 n'est pas en DB, forcer l'étape 1
  const initialStep = cookieStep > 1 && !user?.hunterName ? 1 : cookieStep;

  return (
    <OnboardingFlow
      initialStep={initialStep}
      initialData={{
        step1: {
          hunterName: user?.hunterName ?? "",
          birthDay: user?.birthDay?.toString() ?? "",
          birthMonth: user?.birthMonth?.toString() ?? "",
        },
        step2: {
          favoritePokemonId: user?.favoritePokemonId ?? null,
          favoriteRegion: (user?.favoriteRegion ?? null) as string | null,
        },
        step3: {
          avatar: user?.avatar ?? DEFAULT_AVATAR,
          avatarBackground: user?.avatarBackground ?? DEFAULT_AVATAR_BACKGROUND,
        },
      }}
    />
  );
}
