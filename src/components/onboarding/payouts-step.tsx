"use client";

import { useState } from "react";
import { useOnboardingStore } from "@/store/onboarding";
import { trpc } from "@/lib/trpc/client";

export function PayoutsStep() {
  const { services, setStep } = useOnboardingStore();
  const [error, setError] = useState("");
  const status = trpc.payouts.status.useQuery();

  const connect = trpc.payouts.createOnboardingLink.useMutation({
    onSuccess: ({ url }) => {
      window.location.href = url;
    },
    onError: (err) => setError(err.message),
  });

  const hasPaidServices = services.some((s) => s.priceCents > 0);
  const ready = status.data?.payoutsEnabled;
  const started = status.data?.connected && !ready;

  return (
    <div className="space-y-5">
      {ready ? (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          ✓ Stripe is connected. Client payments will be paid out to your bank.
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          {hasPaidServices
            ? "Clients pay when they book. Connect Stripe so the money goes straight to your bank account. It takes about 5 minutes on Stripe's secure page."
            : "All your services are free right now, so you can skip this. Connect Stripe any time from Earnings if you add paid services."}
        </p>
      )}

      {started && (
        <p className="text-xs text-amber-700">
          Stripe still needs a few details from you before payouts can start.
        </p>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setStep("calendar")}
          className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        {ready ? (
          <button
            type="button"
            onClick={() => setStep("agent")}
            className="flex-1 rounded-lg bg-[#204ecf] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1a3fb5] transition-colors"
          >
            Continue →
          </button>
        ) : (
          <button
            type="button"
            onClick={() => connect.mutate({ returnPath: "/onboarding" })}
            disabled={connect.isPending || status.isLoading}
            className="flex-1 rounded-lg bg-[#204ecf] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1a3fb5] transition-colors disabled:opacity-50"
          >
            {connect.isPending
              ? "Opening Stripe..."
              : started
                ? "Finish on Stripe →"
                : "Connect Stripe →"}
          </button>
        )}
      </div>

      {!ready && (
        <button
          type="button"
          onClick={() => setStep("agent")}
          className="w-full text-center text-xs font-medium text-gray-400 hover:text-gray-600"
        >
          Skip for now. I&apos;ll connect payments later from Earnings.
        </button>
      )}
    </div>
  );
}
