"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { formatHunterName, validateHunterName } from "@/lib/hunter-name-validation";

export async function checkHunterNameAction(name: string) {
  const session = await getSession();
  if (!session) return { available: false };

  if (typeof name !== "string") return { available: false };
  const formatted = formatHunterName(name);
  if (validateHunterName(formatted)) return { available: false };

  if (!(await rateLimit("search", session.user.id))) return { available: false };

  const existing = await prisma.user.findFirst({
    where: {
      hunterName: { equals: formatted, mode: "insensitive" },
      id: { not: session.user.id },
    },
    select: { id: true },
  });

  return { available: !existing };
}
