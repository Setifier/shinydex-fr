"use server";

import { headers } from "next/headers";
import { auth, ErrorCode } from "@/lib/auth";
import { APIError } from "better-auth/api";
import { validatePassword } from "@/lib/password-validation";
import { getSocialProviders } from "@/lib/account-providers";
import { isDisposableEmail } from "@/lib/disposable-email-domains";
import { rateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { emailSchema } from "@/lib/validation";
import type { AuthActionResult } from "@/types/auth-action-result";

export async function signUpEmailAction(formData: FormData): Promise<AuthActionResult> {
  const parsedEmail = emailSchema.safeParse(formData.get("email"));
  if (!parsedEmail.success) return { error: "Veuillez renseigner une adresse mail valide" };
  const email = parsedEmail.data;

  const password = formData.get("password");
  if (typeof password !== "string" || !password) {
    return { error: "Veuillez renseigner un mot de passe" };
  }

  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };

  if (isDisposableEmail(email)) {
    return { error: "Les adresses email jetables ne sont pas acceptées." };
  }

  if (!(await rateLimit("signUp", await getClientIp()))) {
    return { error: RATE_LIMIT_MESSAGE };
  }

  // Nom temporaire — sera défini pendant l'onboarding
  const name = email.split("@")[0];

  try {
    await auth.api.signUpEmail({
      body: { name, email, password },
      headers: await headers(),
    });
    return { error: null };
  } catch (err) {
    if (err instanceof APIError) {
      const errCode = err.body ? (err.body.code as ErrorCode) : "UNKNOWN_ERROR";

      if (errCode === "USER_ALREADY_EXISTS" || errCode === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        const socialProviders = await getSocialProviders(email);

        if (socialProviders.length > 0) {
          const providerNames = socialProviders.map((p) => p.displayName).join(" / ");
          return {
            error: `Un compte existe déjà avec cette adresse via ${providerNames}.`,
            accountConflict: {
              providers: socialProviders,
              type: "signup_account_exists",
            },
          };
        }

        return { error: "Un compte existe déjà avec cette adresse. Connectez-vous ou utilisez le mot de passe oublié." };
      }

      return { error: err.message };
    }
    return { error: "Une erreur est survenue. Veuillez réessayer." };
  }
}
