"use client";

import Link from "next/link";
import { useState } from "react";
import { cancelOnboardingAction } from "@/actions/cancel-onboarding.action";
import { signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function OnboardingNav() {
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancel = async () => {
    setIsCancelling(true);
    await cancelOnboardingAction();
    await signOut();
    window.location.href = "/auth/login";
  };

  return (
    <div className="flex items-center gap-3">
      <Button asChild variant="outline" className="rounded-full px-5 font-bold text-base">
        <Link href="/onboarding">Continuer la création</Link>
      </Button>
      <Button
        variant="ghost"
        onClick={handleCancel}
        disabled={isCancelling}
        className="rounded-full px-5 font-bold text-base text-muted-foreground hover:text-destructive transition-colors"
      >
        {isCancelling ? "Annulation..." : "Annuler la création"}
      </Button>
    </div>
  );
}
