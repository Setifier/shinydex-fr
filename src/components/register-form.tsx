"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { signUpEmailAction } from "@/actions/sign-up-email.action";
import { PasswordRequirements } from "@/components/password-requirements";
import { signIn } from "@/lib/auth-client";
import type { AuthActionResult } from "@/types/auth-action-result";

export const RegisterForm = () => {
  const [isPending, setIsPending] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const [accountConflict, setAccountConflict] = useState<AuthActionResult["accountConflict"]>();

  const router = useRouter();

  async function handleSubmit(evt: React.FormEvent<HTMLFormElement>) {
    evt.preventDefault();
    setAccountConflict(undefined);
    setPasswordMismatch(false);

    if (password !== confirmPassword) {
      setPasswordMismatch(true);
      return;
    }

    setIsPending(true);

    const formData = new FormData(evt.target as HTMLFormElement);

    const result = await signUpEmailAction(formData);

    if (result.error) {
      if (result.accountConflict) {
        setAccountConflict(result.accountConflict);
      } else {
        toast.error(result.error);
      }
      setIsPending(false);
    } else {
      toast.success("Inscription réussie ! Vérifie ta boîte mail.");
      router.push("/auth/verify-email");
    }
  }

  return (
    <div className="w-full space-y-4">
      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-6">
        <div className="w-full space-y-3">
          <Label htmlFor="email">Adresse mail</Label>
          <Input id="email" type="email" name="email" className="w-full" />
          <Label htmlFor="password">Mot de passe</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              className="w-full pr-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <PasswordRequirements password={password} visible={passwordFocused || password.length > 0} />
          <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              name="confirmPassword"
              className="w-full pr-10"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {passwordMismatch && (
            <p className="text-sm text-destructive">Les mots de passe ne correspondent pas.</p>
          )}
        </div>

        <Button
          variant="default"
          size="lg"
          className="w-full py-3 font-semibold bg-primary hover:bg-primary-dark text-white rounded-lg"
          type="submit"
          disabled={isPending}
        >
          S&apos;inscrire avec un Email
        </Button>

        <p className="text-xs text-center text-muted-foreground leading-relaxed">
          En créant un compte, vous acceptez les{" "}
          <Link href="/cgu" className="underline underline-offset-2 hover:text-foreground">
            conditions d&apos;utilisation
          </Link>{" "}
          et la{" "}
          <Link href="/confidentialite" className="underline underline-offset-2 hover:text-foreground">
            politique de confidentialité
          </Link>
          .
        </p>
      </form>

      {accountConflict && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-3">
          <p className="text-sm text-amber-800">
            {`Un compte existe déjà avec cette adresse via ${accountConflict.providers.map((p) => p.displayName).join(" / ")}.`}
          </p>
          <div className="flex flex-col gap-2">
            {accountConflict.providers.map((provider) => (
              <Button
                key={provider.providerId}
                variant="outline"
                className="w-full border-amber-300 hover:bg-amber-100"
                onClick={() =>
                  signIn.social({
                    provider: provider.providerId as "google" | "discord",
                    callbackURL: "/profile",
                  })
                }
              >
                Se connecter avec {provider.displayName}
              </Button>
            ))}
          </div>
          <p className="text-xs text-amber-600">
            Ou{" "}
            <Link href="/auth/login" className="underline hover:text-amber-800">
              connectez-vous à votre compte existant
            </Link>
          </p>
        </div>
      )}
    </div>
  );
};
