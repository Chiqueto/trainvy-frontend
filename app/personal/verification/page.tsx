import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BottomNav } from "@/app/_components/bottom-nav";
import { Logo } from "@/app/_components/logo";
import { NotificationHub } from "@/app/_components/notification-hub";
import { getProfessionalRegistration } from "@/app/_lib/api/fetch-generated";
import { getCachedCommercialContext } from "@/app/_lib/server-context";
import { ThemeToggle } from "@/components/theme-toggle";
import { ProfessionalRegistrationForm } from "../_components/professional-registration-form";

export const dynamic = "force-dynamic";

export default async function VerificationPage() {
  const [identity, registration] = await Promise.all([
    getCachedCommercialContext(),
    getProfessionalRegistration({ cache: "no-store" }),
  ]);
  if (identity.status === 401) redirect("/auth");
  if (identity.status !== 200)
    throw new Error("Não foi possível verificar sua conta.");
  if (!identity.data?.accountSetupCompletedAt) redirect("/auth/complete");
  if (identity.data.accountType !== "COACH") redirect("/profile");

  const alreadyGranted = Boolean(identity.data.professionalAccessGranted);

  return (
    <div className="personal-workspace flex min-h-svh min-w-0 flex-col bg-background pb-24 lg:pb-8">
      <header className="trainvy-page sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border/60 bg-background/95 px-5 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/profile"
            aria-label="Voltar para perfil"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <Logo size="sm" asLink />
        </div>
        <div className="flex items-center gap-2">
          <NotificationHub variant="header" />
          <ThemeToggle />
        </div>
      </header>

      <main className="trainvy-page mx-auto w-full max-w-xl px-5 py-5 flex flex-col gap-5">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            {alreadyGranted
              ? "Cadastro Profissional"
              : "Habilitação Profissional Obrigatória"}
          </h1>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {alreadyGranted
              ? "Consulte ou atualize seu CREF, categoria e dados de registro profissional."
              : "Para atuar como Personal Trainer no Trainvy e prescrever treinos para seus alunos, informe suas credenciais e declare a responsabilidade técnica."}
          </p>
        </div>

        <ProfessionalRegistrationForm
          registration={registration.status === 200 ? registration.data : null}
          alreadyActive={alreadyGranted}
        />
      </main>

      <BottomNav isCoach={true} activePage="profile" />
    </div>
  );
}
