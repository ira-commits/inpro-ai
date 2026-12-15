"use client";

import { useEffect, useState } from "react";
import { useOnboardingStore, type OnboardingStep, type ServiceDraft } from "@/store/onboarding";
import { StepIndicator } from "./step-indicator";
import { ProfileStep } from "./profile-step";
import { ServicesStep } from "./services-step";
import { AgentStep } from "./agent-step";
import { CalendarStep } from "./calendar-step";
import { PayoutsStep } from "./payouts-step";
import { GoLiveStep } from "./go-live-step";

const STEP_TITLES: Record<string, { title: string; subtitle: string }> = {
  profile: {
    title: "Your consultant profile",
    subtitle: "This is what clients see on your public page.",
  },
  services: {
    title: "What do you offer?",
    subtitle: "Add the services clients can book with you.",
  },
  calendar: {
    title: "Connect your calendar",
    subtitle: "So your AI can offer clients your real open times.",
  },
  payouts: {
    title: "Get paid",
    subtitle: "Connect Stripe so client payments land in your bank.",
  },
  agent: {
    title: "Configure your AI agent",
    subtitle: "Your AI will chat with clients and book sessions on your behalf.",
  },
  golive: {
    title: "You're ready to go live",
    subtitle: "Publish your page and your AI starts taking clients.",
  },
};

interface OnboardingShellProps {
  /** What the server already has saved, so the wizard resumes instead of restarting */
  initial: {
    step: OnboardingStep;
    profile?: { slug: string; headline: string; bio: string; timezone: string };
    services: ServiceDraft[];
    calUsername?: string;
  };
  suggestedSlug?: string;
  avatarUrl?: string | null;
  fullName?: string | null;
}

export function OnboardingShell({
  initial,
  suggestedSlug = "",
  avatarUrl,
  fullName,
}: OnboardingShellProps) {
  const { step, hydrate } = useOnboardingStore();
  const [ready, setReady] = useState(false);

  // Load saved progress on first mount; fall back to a slug from the LinkedIn name
  useEffect(() => {
    hydrate({
      step: initial.step,
      profile: initial.profile ?? (suggestedSlug ? { slug: suggestedSlug } : undefined),
      services: initial.services,
      calUsername: initial.calUsername,
    });
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!ready || step === "done") return null;

  const { title, subtitle } = STEP_TITLES[step];

  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <StepIndicator current={step} />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-base font-bold text-[#1a2744]">{title}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
        </div>

        {step === "profile" && (
          <ProfileStep avatarUrl={avatarUrl} fullName={fullName} />
        )}
        {step === "services" && <ServicesStep />}
        {step === "calendar" && <CalendarStep />}
        {step === "payouts" && <PayoutsStep />}
        {step === "agent" && <AgentStep />}
        {step === "golive" && <GoLiveStep fullName={fullName} />}
      </div>
    </div>
  );
}
