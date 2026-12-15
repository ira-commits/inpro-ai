"use client";

import { useState } from "react";
import { useOnboardingStore } from "@/store/onboarding";
import { trpc } from "@/lib/trpc/client";

/** Accepts "jane", "cal.com/jane" or "https://cal.com/jane/consultation" */
function parseCalUsername(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/^(app\.)?cal\.com\//, "")
    .split(/[/?#]/)[0];
}

export function CalendarStep() {
  const { calUsername, setCalUsername, setStep } = useOnboardingStore();
  const [error, setError] = useState("");

  const save = trpc.consultants.setCalUsername.useMutation({
    onSuccess: () => setStep("payouts"),
    onError: (err) => setError(err.message),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const username = parseCalUsername(calUsername);
    if (!/^[A-Za-z0-9._-]{2,64}$/.test(username)) {
      setError("Enter your Cal.com username, e.g. jane-doe");
      return;
    }
    setError("");
    setCalUsername(username);
    save.mutate({ calUsername: username });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-[#1a2744] mb-1.5">
          Your Cal.com link
        </label>
        <div className="flex items-center rounded-lg border border-gray-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#204ecf]">
          <span className="px-3 py-2.5 text-sm text-gray-400 bg-gray-50 border-r border-gray-200 shrink-0">
            cal.com/
          </span>
          <input
            type="text"
            placeholder="jane-doe"
            value={calUsername}
            onChange={(e) => setCalUsername(e.target.value)}
            className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
          />
        </div>
        <p className="mt-1 text-xs text-gray-400">
          Your AI uses this to show clients your real open times. In Cal.com, add an
          event type with the URL <span className="font-medium">consultation</span>.
        </p>
        <p className="mt-1 text-xs text-gray-400">
          No Cal.com account?{" "}
          <a
            href="https://cal.com/signup"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#204ecf] hover:underline"
          >
            Create one free
          </a>
          , then come back.
        </p>
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setStep("services")}
          className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={save.isPending}
          className="flex-1 rounded-lg bg-[#204ecf] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1a3fb5] transition-colors disabled:opacity-50"
        >
          {save.isPending ? "Saving..." : "Continue →"}
        </button>
      </div>

      <button
        type="button"
        onClick={() => setStep("payouts")}
        className="w-full text-center text-xs font-medium text-gray-400 hover:text-gray-600"
      >
        Skip for now. My AI will collect times by email instead.
      </button>
    </form>
  );
}
