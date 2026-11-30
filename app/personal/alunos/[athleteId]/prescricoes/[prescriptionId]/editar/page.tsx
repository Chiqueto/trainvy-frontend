import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { BottomNav } from "@/app/_components/bottom-nav";
import {
  getCoachAthleteDetails,
  getCoachPrescriptionDetails,
} from "@/app/_lib/api/fetch-generated";
import { requireAccountSetup } from "@/app/_lib/require-account-setup";
import { getCachedCommercialContext } from "@/app/_lib/server-context";
import { CoachPrescriptionBuilder } from "../../../_components/coach-prescription-builder";

interface EditPrescriptionPageProps {
  params: Promise<{
    athleteId: string;
    prescriptionId: string;
  }>;
}

export default async function EditPrescriptionPage({
  params,
}: EditPrescriptionPageProps) {
  const [, commercialRes, { athleteId, prescriptionId }] = await Promise.all([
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
  let prescriptionData = null;

  try {
    const [athleteRes, prescriptionRes] = await Promise.all([
      getCoachAthleteDetails(athleteId, { cache: "no-store" }),
      getCoachPrescriptionDetails(prescriptionId, { cache: "no-store" }),
    ]);

    if (athleteRes.status === 200) athleteData = athleteRes.data;
    if (prescriptionRes.status === 200) prescriptionData = prescriptionRes.data;
  } catch {
    // 404
  }

  if (
    !athleteData ||
    !prescriptionData ||
    prescriptionData.athleteId !== athleteId
  ) {
    notFound();
  }

  const { status } = prescriptionData;
  if (
    status !== "DRAFT" &&
    status !== "SENT" &&
    !(status === "ACCEPTED" && prescriptionData.acceptedWorkoutPlanId)
  ) {
    redirect(`/personal/alunos/${athleteId}?tab=prescriptions`);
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
        </div>

        {/* Título */}
        <div className="space-y-1">
          <h1 className="font-heading text-xl font-bold text-foreground">
            {status === "DRAFT"
              ? "Editar rascunho de prescrição"
              : "Editar prescrição"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {status === "ACCEPTED"
              ? "A atualização aprovada será aplicada ao plano vinculado de "
              : status === "SENT"
                ? "A nova versão será exibida no envio para "
                : "Ajuste os exercícios e parâmetros antes de enviar para "}
            <strong>{athleteData.name}</strong>.
          </p>
        </div>

        <CoachPrescriptionBuilder
          athleteId={athleteId}
          athleteName={athleteData.name}
          initialData={{
            id: prescriptionData.id,
            status,
            originType: prescriptionData.originType,
            allowStudentSubstitution: prescriptionData.allowStudentSubstitution,
            name: prescriptionData.name,
            notes: prescriptionData.notes,
            version: prescriptionData.version,
            workoutDays: prescriptionData.payload?.workoutDays,
          }}
        />
      </main>

      <BottomNav isCoach={true} activePage="athletes" />
    </div>
  );
}
