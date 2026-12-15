import { eq } from "drizzle-orm";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { consultants } from "@/server/db/schema";
import { getStripe } from "@/lib/stripe";

function requireStripe() {
  const stripe = getStripe();
  if (!stripe) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "Payments aren't set up on InPro.ai yet. You can skip this step for now.",
    });
  }
  return stripe;
}

export const payoutsRouter = createTRPCRouter({
  /** Where the consultant's Stripe Connect (Express) account stands */
  status: protectedProcedure.query(async ({ ctx }) => {
    const consultant = await ctx.db.query.consultants.findFirst({
      where: eq(consultants.userId, ctx.user.id),
      columns: { stripeAccountId: true },
    });
    const stripe = getStripe();
    if (!consultant?.stripeAccountId || !stripe) {
      return { connected: false, payoutsEnabled: false, detailsSubmitted: false };
    }
    const account = await stripe.accounts.retrieve(consultant.stripeAccountId);
    return {
      connected: true,
      payoutsEnabled: account.payouts_enabled ?? false,
      detailsSubmitted: account.details_submitted ?? false,
    };
  }),

  /**
   * Creates the consultant's Express account on first use, then returns a
   * Stripe-hosted onboarding link that sends them back to `returnPath`.
   */
  createOnboardingLink: protectedProcedure
    .input(z.object({ returnPath: z.enum(["/onboarding", "/earnings"]) }))
    .mutation(async ({ ctx, input }) => {
      const stripe = requireStripe();
      const consultant = await ctx.db.query.consultants.findFirst({
        where: eq(consultants.userId, ctx.user.id),
      });
      if (!consultant) throw new TRPCError({ code: "NOT_FOUND" });

      let accountId = consultant.stripeAccountId;
      if (!accountId) {
        const account = await stripe.accounts.create({
          type: "express",
          email: ctx.user.email ?? undefined,
          capabilities: {
            card_payments: { requested: true },
            transfers: { requested: true },
          },
          business_profile: {
            url: `${process.env.NEXT_PUBLIC_APP_URL}/${consultant.slug}`,
          },
          metadata: { consultantId: consultant.id },
        });
        accountId = account.id;
        await ctx.db
          .update(consultants)
          .set({ stripeAccountId: accountId })
          .where(eq(consultants.id, consultant.id));
      }

      const base = process.env.NEXT_PUBLIC_APP_URL;
      const link = await stripe.accountLinks.create({
        account: accountId,
        type: "account_onboarding",
        return_url: `${base}${input.returnPath}?stripe=return`,
        refresh_url: `${base}${input.returnPath}?stripe=refresh`,
      });
      return { url: link.url };
    }),
});
