"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";

export function ConnectStripeButton() {
  const [error, setError] = useState("");
  const status = trpc.payouts.status.useQuery();
  const connect = trpc.payouts.createOnboardingLink.useMutation({
    onSuccess: ({ url }) => {
      window.location.href = url;
    },
    onError: (err) => setError(err.message),
  });

  if (status.data?.payoutsEnabled) {
    return (
      <p className="text-sm font-medium text-green-700">
        ✓ Stripe connected. Payouts go to your bank account.
      </p>
    );
  }

  return (
    <div>
      <button
        onClick={() => connect.mutate({ returnPath: "/earnings" })}
        disabled={connect.isPending || status.isLoading}
        className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        {connect.isPending
          ? "Opening Stripe..."
          : status.data?.connected
            ? "Finish Stripe setup"
            : "Connect Stripe"}
      </button>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}
