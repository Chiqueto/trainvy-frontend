import { redirect } from "next/navigation";
import { requireAccountSetup } from "@/app/_lib/require-account-setup";
import {
  getCachedCommercialContext,
  getCachedSession,
  getCachedUserTrainData,
} from "@/app/_lib/server-context";
import { readReturnToCookie } from "@/app/_lib/auth-return-to";
import { OnboardingForm } from "./_components/onboarding-form";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const session = await getCachedSession();

  if (!session.data?.user) redirect("/auth");

  const [, commercialRes, returnTo] = await Promise.all([
    requireAccountSetup(),
    getCachedCommercialContext().catch(() => null),
    readReturnToCookie(),
  ]);

  // Personal Trainers (COACH) não fazem onboarding de aluno iniciante
  if (
    commercialRes?.status === 200 &&
    commercialRes.data.accountType === "COACH"
  ) {
    redirect("/personal");
  }

  const trainData = await getCachedUserTrainData();

  if (trainData.status === 200 && trainData.data) {
    if (returnTo) {
      redirect("/auth/return");
    }
    redirect("/");
  }

  if (trainData.status === 401) redirect("/auth");
  if (trainData.status !== 200 && trainData.status !== 404) {
    throw new Error("Não foi possível carregar seus dados. Tente novamente.");
  }

  return <OnboardingForm />;
}
