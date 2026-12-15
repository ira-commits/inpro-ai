"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOnboardingStore } from "@/store/onboarding";
import { trpc } from "@/lib/trpc/client";
import { GoLiveModal } from "@/components/consultant/go-live-modal";

interface GoLiveStepProps {
  fullName?: string | null;
}

export function GoLiveStep({ fullName }: GoLiveStepProps) {
  const router = useRouter();
  const { profile, agent } = useOnboardingStore();
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  const publish = trpc.consultants.publish.useMutation({
    onSuccess: () => setShowModal(true),
    onError: (err) => setError(err.message),
  });

  return (
    <div className="space-y-5">
      {showModal && (
        <GoLiveModal
          slug={profile.slug}
          name={fullName ?? profile.slug}
          headline={profile.headline}
          onClose={() => router.push("/dashboard")}
        />
      )}

      <ul className="space-y-2 text-sm text-[#1a2744]">
        <li>✓ Profile at inpro.ai/{profile.slug}</li>
        <li>✓ Services ready to book</li>
        <li>✓ {agent.name || "Your AI"} is set up</li>
      </ul>

      <p className="text-sm text-gray-500">
        Going live makes your page and AI public so clients can chat and book. You can
        train your AI on your resume and materials on the Agent page any time.
      </p>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        type="button"
        onClick={() => publish.mutate()}
        disabled={publish.isPending}
        className="w-full rounded-lg bg-[#204ecf] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1a3fb5] transition-colors disabled:opacity-50"
      >
        {publish.isPending ? "Going live..." : "Go live"}
      </button>
      <button
        type="button"
        onClick={() => router.push("/dashboard")}
        className="w-full text-center text-xs font-medium text-gray-400 hover:text-gray-600"
      >
        Not yet. Take me to my dashboard.
      </button>
    </div>
  );
}
