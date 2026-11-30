"use server";

import { headers } from "next/headers";
import { getSessionCookie } from "better-auth/cookies";
import { getPublicAiAvailability } from "@/app/_lib/api/fetch-generated";
import { getCachedCommercialContext } from "@/app/_lib/server-context";

export async function loadAiAvailability() {
  const disabled = {
    professionalAiEnabled: false,
    athleteAiEnabled: false,
    accountType: null as string | null,
    enabled: false,
    chatEnabled: false,
    planningEnabled: false,
  };
  try {
    const hasSessionCookie = Boolean(
      getSessionCookie(new Headers(await headers())),
    );
    const [policy, context] = await Promise.all([
      getPublicAiAvailability({ cache: "no-store" }),
      hasSessionCookie ? getCachedCommercialContext() : Promise.resolve(null),
    ]);
    if (policy.status !== 200) return disabled;
    const flags = policy.data;
    if (!hasSessionCookie || !context || context.status !== 200) {
      return { ...disabled, ...flags };
    }
    const accountType = context.data.accountType;
    const audienceEnabled =
      accountType === "COACH"
        ? flags.professionalAiEnabled
        : flags.athleteAiEnabled;
    const has = (key: string) =>
      context.data.entitlements.some((entry) => entry.key === key);
    const chatEnabled = audienceEnabled && has("AI_CHAT");
    const planningEnabled =
      audienceEnabled &&
      has(accountType === "COACH" ? "AI_PLAN_GENERATION" : "AI_CHAT");
    return {
      ...flags,
      accountType,
      enabled: chatEnabled || planningEnabled,
      chatEnabled,
      planningEnabled,
    };
  } catch {
    return disabled;
  }
}
