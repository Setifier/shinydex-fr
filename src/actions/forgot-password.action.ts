"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { emailSchema } from "@/lib/validation";

export async function forgotPasswordAction(formData: FormData) {
  const parsedEmail = emailSchema.safeParse(formData.get("email"));
  if (!parsedEmail.success) return { error: "Veuillez renseigner une adresse mail valide" };
  const email = parsedEmail.data;

  const [ipAllowed, emailAllowed] = await Promise.all([
    rateLimit("passwordResetRequestIp", await getClientIp()),
    rateLimit("passwordResetRequest", email),
  ]);
  if (!ipAllowed || !emailAllowed) return { error: RATE_LIMIT_MESSAGE };

  try {
    await auth.api.requestPasswordReset({
      headers: await headers(),
      body: { email, redirectTo: "/auth/reset-password" },
    });
  } catch (err) {
    console.error("[forgot-password]", err);
  }

  // Réponse identique que le compte existe ou non (pas d'énumération d'adresses)
  return { error: null };
}
