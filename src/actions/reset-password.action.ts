"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { validatePassword } from "@/lib/password-validation";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";

export async function resetPasswordAction(newPassword: string, token: string) {
  if (typeof newPassword !== "string" || !newPassword) {
    return { error: "Veuillez renseigner un nouveau mot de passe" };
  }
  if (typeof token !== "string" || !token || token.length > 512) {
    return { error: "Lien de réinitialisation invalide ou expiré." };
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) return { error: passwordError };

  if (!(await rateLimit("passwordReset", await getClientIp()))) {
    return { error: RATE_LIMIT_MESSAGE };
  }

  try {
    await auth.api.resetPassword({
      headers: await headers(),
      body: { newPassword, token },
    });
    return { error: null };
  } catch (err) {
    if (err instanceof APIError) {
      return { error: "Lien de réinitialisation invalide ou expiré." };
    }
    return { error: "Une erreur est survenue. Veuillez réessayer." };
  }
}
