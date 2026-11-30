import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { BottomNav } from "@/app/_components/bottom-nav";
import { getCoachAthleteDetails } from "@/app/_lib/api/fetch-generated";
import { requireAccountSetup } from "@/app/_lib/require-account-setup";
import { getCachedCommercialContext } from "@/app/_lib/server-context";
import { CoachPrescriptionBuilder } from "../_components/coach-prescription-builder";

interface PrescribeWorkoutPageProps {
  params: Promise<{
    athleteId: string;
  }>;
}

export default async function PrescribeWorkoutPage({
  params,
}: PrescribeWorkoutPageProps) {
  const [, commercialRes, { athleteId }] = await Promise.all([
    requireAccountSetup(),
    getCachedCommercialContext(),
    params,
  ]);

  if (commercialRes.status !== 200 || !commercialRes.data) {
    redirect("/profile");
  }

  const { accountType, entitlements } = commercialRes.data;
  if (accountType !== "COACH") {
    redirect("/profile");
  }

  const hasAssignWorkouts = entitlements.some(
    (e) => e.key === "ASSIGN_WORKOUTS",
  );
  if (!hasAssignWorkouts) {
    redirect("/personal");
  }

  let athleteData = null;
  try {
    const athleteRes = await getCoachAthleteDetails(athleteId, {
      cache: "no-store",
    });
    if (athleteRes.status === 200) {
      athleteData = athleteRes.data;
    }
  } catch {
    // 404
  }

  if (!athleteData) {
    notFound();
  }

  return (
    <div className="personal-workspace flex min-h-svh min-w-0 flex-col bg-background pb-24 lg:pb-8">
      <main className="trainvy-page mx-auto w-full px-5 py-4 flex flex-col gap-5">
        {/* Header com Navegação */}
        <div className="flex items-center justify-between">
          <Link
            href={`/personal/alunos/${athleteId}?tab=prescriptions`}
            className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-muted-foreground hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="size-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Voltar para {athleteData.name}</span>
          </Link>
          <span className="font-heading text-[10px] uppercase font-bold tracking-wider text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full">
            Prescrição
          </span>
        </div>

        {/* Título */}
        <div className="space-y-1">
          <h1 className="font-heading text-xl font-bold text-foreground">
            Prescrever Treino
          </h1>
          <p className="text-xs text-muted-foreground">
            Elabore um planejamento estruturado para{" "}
            <strong>{athleteData.name}</strong>
          </p>
        </div>

        <CoachPrescriptionBuilder
          athleteId={athleteId}
          athleteName={athleteData.name}
        />
      </main>

      <BottomNav isCoach={true} activePage="athletes" />
    </div>
  );
}
