import { create } from "zustand";

export type OnboardingStep = "profile" | "services" | "calendar" | "payouts" | "agent" | "golive" | "done";

export interface ServiceDraft {
  id: string; // local draft id
  savedId?: string; // services.id once saved to the DB
  name: string;
  description: string;
  durationMinutes: number;
  priceCents: number;
}

interface OnboardingState {
  step: OnboardingStep;
  profile: {
    slug: string;
    headline: string;
    bio: string;
    timezone: string;
  };
  services: ServiceDraft[];
  calUsername: string;
  agent: {
    name: string;
    persona: string;
    greeting: string;
  };
  setStep: (step: OnboardingStep) => void;
  setCalUsername: (calUsername: string) => void;
  setProfile: (profile: Partial<OnboardingState["profile"]>) => void;
  addService: (service: ServiceDraft) => void;
  removeService: (id: string) => void;
  markServiceSaved: (id: string, savedId: string) => void;
  hydrate: (state: {
    step?: OnboardingStep;
    profile?: Partial<OnboardingState["profile"]>;
    services?: ServiceDraft[];
    calUsername?: string;
    agent?: Partial<OnboardingState["agent"]>;
  }) => void;
  setAgent: (agent: Partial<OnboardingState["agent"]>) => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  step: "profile",
  profile: { slug: "", headline: "", bio: "", timezone: "America/New_York" },
  services: [],
  calUsername: "",
  agent: { name: "", persona: "", greeting: "" },

  setStep: (step) => set({ step }),
  setCalUsername: (calUsername) => set({ calUsername }),
  setProfile: (profile) =>
    set((s) => ({ profile: { ...s.profile, ...profile } })),
  addService: (service) =>
    set((s) => ({ services: [...s.services, service] })),
  removeService: (id) =>
    set((s) => ({ services: s.services.filter((sv) => sv.id !== id) })),
  markServiceSaved: (id, savedId) =>
    set((s) => ({
      services: s.services.map((sv) => (sv.id === id ? { ...sv, savedId } : sv)),
    })),
  hydrate: ({ step, profile, services, calUsername, agent }) =>
    set((s) => ({
      step: step ?? s.step,
      calUsername: calUsername ?? s.calUsername,
      services: services ?? s.services,
      profile: { ...s.profile, ...profile },
      agent: { ...s.agent, ...agent },
    })),
  setAgent: (agent) =>
    set((s) => ({ agent: { ...s.agent, ...agent } })),
}));
