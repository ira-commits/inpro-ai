import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { consultants } from "@/server/db/schema";

export type OnboardingStepId =
  | "profile"
  | "services"
  | "calendar"
  | "payouts"
  | "agent"
  | "golive"
  | "done";

/**
 * Loads what a consultant has already saved during onboarding and works out
 * which step they should land on, so a refresh or a second login resumes
 * where they left off instead of starting over (or skipping to the dashboard).
 */
export async function getOnboardingState(userId: string) {
  const consultant = await db.query.consultants.findFirst({
    where: eq(consultants.userId, userId),
    with: { services: true, agents: true },
  });

  const services = consultant?.services ?? [];
  const agent = consultant?.agents?.[0] ?? null;

  let nextStep: OnboardingStepId = "done";
  if (!consultant || !consultant.headline) nextStep = "profile";
  else if (services.length === 0) nextStep = "services";
  // Calendar and payouts are optional; resume at the first one not done yet
  else if (!agent) {
    const hasPaidServices = services.some((s) => s.priceCents > 0);
    if (!consultant.calUsername) nextStep = "calendar";
    else if (hasPaidServices && !consultant.stripeAccountId) nextStep = "payouts";
    else nextStep = "agent";
  }

  return { consultant: consultant ?? null, services, agent, nextStep };
}

export type OnboardingState = Awaited<ReturnType<typeof getOnboardingState>>;
