"use client";

import { useState } from "react";
import { Step1Identity } from "@/components/onboarding/step1-identity";
import { Step2Preferences } from "@/components/onboarding/step2-preferences";
import { Step3Avatar } from "@/components/onboarding/step3-avatar";
import { Step4Shinydex } from "@/components/onboarding/step4-shinydex";

export interface OnboardingData {
  step1: { hunterName: string; birthDay: string; birthMonth: string };
  step2: { favoritePokemonId: string | null; favoriteRegion: string | null };
  step3: { avatar: string; avatarBackground: string };
}

interface Props {
  initialStep: number;
  initialData: OnboardingData;
}

function syncStepCookie(step: number) {
  document.cookie = `onboarding_step=${step}; path=/; SameSite=Lax; Max-Age=86400`;
}

export function OnboardingFlow({ initialStep, initialData }: Props) {
  const [step, setStep] = useState(initialStep);
  const [data, setData] = useState<OnboardingData>(initialData);

  const goBack = (prevStep: number) => {
    syncStepCookie(prevStep);
    setStep(prevStep);
  };

  const updateStep1 = (values: OnboardingData["step1"]) => {
    setData((prev) => ({ ...prev, step1: values }));
    syncStepCookie(2);
    setStep(2);
  };

  const updateStep2 = (values: OnboardingData["step2"]) => {
    setData((prev) => ({ ...prev, step2: values }));
    syncStepCookie(3);
    setStep(3);
  };

  const updateStep3 = (values: OnboardingData["step3"]) => {
    setData((prev) => ({ ...prev, step3: values }));
    syncStepCookie(4);
    setStep(4);
  };

  switch (step) {
    case 1:
      return <Step1Identity onNext={updateStep1} initialData={data.step1} />;
    case 2:
      return (
        <Step2Preferences
          onNext={updateStep2}
          onBack={() => goBack(1)}
          initialData={data.step2}
        />
      );
    case 3:
      return (
        <Step3Avatar
          onNext={updateStep3}
          onBack={() => goBack(2)}
          initialData={data.step3}
        />
      );
    case 4:
      return <Step4Shinydex onBack={() => goBack(3)} />;
    default:
      return <Step1Identity onNext={updateStep1} initialData={data.step1} />;
  }
}
