"use client";

import Link from "next/link";
import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Dumbbell,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { authClient } from "@/app/_lib/auth-client";
import type { ListPublicPlans200Item } from "@/app/_lib/api/fetch-generated";
import {
  beginSignup,
  loadCoachDeclarationTerm,
  loadCoachPlans,
  loadSignupLegalDocuments,
  type SignupLegalDocument,
} from "../_actions";
import styles from "./auth.module.css";
import { useAiAvailability } from "@/app/_components/ai-availability-provider";
import {
  maskCpf,
  maskCref,
  validCpf,
} from "@/app/_lib/professional-input-masks";
import { LegalDocumentReader } from "@/app/_components/legal-document-reader";

const states = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;

const labels: Record<string, string> = {
  COACH_DASHBOARD: "Área do personal",
  MANAGE_ATHLETES: "Alunos",
  ASSIGN_WORKOUTS: "Planejamento de alunos",
  VIEW_ATHLETE_HISTORY: "Histórico dos alunos",
  ADVANCED_STATS: "Estatísticas avançadas",
  AI_CHAT: "Assistente de IA",
  AI_PLAN_GENERATION: "Planejamento com IA",
  SOURCE_LIBRARY: "Biblioteca de fontes",
  WORKOUT_PLAN_LIMIT: "Planos próprios ilimitados",
  WORKOUT_DAY_LIMIT: "Treinos ilimitados por ficha",
  PERIODIZATIONS: "Periodizações completas",
};

type SignupStep = 1 | 2 | 3;

export function SignupForm({
  authenticated = false,
  returnTo,
  initialAccountType,
}: {
  authenticated?: boolean;
  returnTo?: string | null;
  initialAccountType?: "ATHLETE" | "COACH";
}) {
  const router = useRouter();
  const { professionalAiEnabled } = useAiAvailability();
  const mainRef = useRef<HTMLElement>(null);
  const hasInteractedRef = useRef(false);

  const [type, setType] = useState<"ATHLETE" | "COACH" | null>(
    initialAccountType ?? null,
  );
  const [step, setStep] = useState<SignupStep>(initialAccountType ? 2 : 1);
  const [direction, setDirection] = useState<"forward" | "back">("forward");

  const [plans, setPlans] = useState<ListPublicPlans200Item[]>([]);
  const [planCode, setPlanCode] = useState("");
  const [loadingPlans, setLoadingPlans] = useState(
    initialAccountType === "COACH",
  );
  const [planError, setPlanError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Core Terms of Use & Privacy Policy for both ATHLETE and COACH
  const [coreDocuments, setCoreDocuments] = useState<SignupLegalDocument[]>([]);
  const [coreTermsAccepted, setCoreTermsAccepted] = useState(false);
  const [loadingLegalDocs, setLoadingLegalDocs] = useState(true);
  const [legalDocsError, setLegalDocsError] = useState(false);
  const [legalRetry, setLegalRetry] = useState(0);

  // Professional declaration fields for COACH
  const [fullName, setFullName] = useState("");
  const [cpf, setCpf] = useState("");
  const [cref, setCref] = useState("");
  const [region, setRegion] = useState("");
  const [category, setCategory] = useState("Graduado");
  const [termAccepted, setTermAccepted] = useState(false);
  const [term, setTerm] = useState<{
    version: string;
    contentHash: string;
    contentMd: string;
  } | null>(null);

  useEffect(() => {
    let current = true;
    const loader =
      typeof loadSignupLegalDocuments === "function"
        ? loadSignupLegalDocuments()
        : Promise.resolve(null);
    loader
      .then((res) => {
        if (!current) return;
        if (res?.success && res.coreDocuments.length > 0) {
          setCoreDocuments(res.coreDocuments);
          setLegalDocsError(false);
          if (res.coachDeclarationTerm) {
            setTerm(res.coachDeclarationTerm);
          }
        } else {
          setLegalDocsError(true);
        }
        setLoadingLegalDocs(false);
      })
      .catch(() => {
        if (!current) return;
        setLegalDocsError(true);
        setLoadingLegalDocs(false);
      });

    return () => {
      current = false;
    };
  }, [legalRetry]);

  useEffect(() => {
    if (type !== "COACH") return;
    let current = true;
    loadCoachPlans()
      .then((result) => {
        if (!current) return;
        if (result.success) {
          setPlans(result.plans);
          setPlanCode((prev) =>
            prev && result.plans.some((p) => p.code === prev) ? prev : "",
          );
        } else {
          setPlanError(true);
        }
        setLoadingPlans(false);
      })
      .catch(() => {
        if (current) {
          setPlanError(true);
          setLoadingPlans(false);
        }
      });

    if (typeof loadCoachDeclarationTerm === "function") {
      loadCoachDeclarationTerm()
        ?.then?.((res) => {
          if (!current) return;
          if (res?.success && res.term) {
            setTerm((prev) => prev ?? res.term);
          }
        })
        ?.catch?.(() => {});
    }

    return () => {
      current = false;
    };
  }, [type, retry, professionalAiEnabled]);

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    mainRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [step]);

  function navigateToStep(nextStep: SignupStep, dir: "forward" | "back") {
    hasInteractedRef.current = true;
    setDirection(dir);
    setStep(nextStep);
    setError("");
  }

  function chooseType(value: "ATHLETE" | "COACH") {
    const changed = value !== type;
    setType(value);
    setError("");
    if (changed) {
      setPlanError(false);
      setPlanCode("");
      if (value === "COACH") {
        setLoadingPlans(true);
        setPlans([]);
      } else {
        setLoadingPlans(false);
      }
    }
    navigateToStep(2, "forward");
  }

  const isCoreTermsValid =
    !loadingLegalDocs &&
    !legalDocsError &&
    coreDocuments.length > 0 &&
    coreTermsAccepted;
  const isCpfValid = cpf.replace(/\D/g, "").length === 11 && validCpf(cpf);
  const isCrefValid = /^\d{6}-[GP]$/.test(cref.trim());
  const isCoachFormValid =
    type !== "COACH" ||
    (isCoreTermsValid &&
      fullName.trim().length >= 5 &&
      isCpfValid &&
      isCrefValid &&
      region !== "" &&
      category.trim().length >= 3 &&
      termAccepted &&
      term !== null);

  async function submit() {
    if (!type) return;
    setBusy(true);
    setError("");
    try {
      if (!isCoreTermsValid) {
        setError(
          "Aceite os Termos de Uso e a Política de Privacidade para continuar.",
        );
        setBusy(false);
        return;
      }

      if (type === "COACH" && !isCoachFormValid) {
        setError(
          "Preencha todos os dados profissionais obrigatórios (CREF) e aceite os termos obrigatórios.",
        );
        setBusy(false);
        return;
      }

      const payload: Parameters<typeof beginSignup>[0] = {
        accountType: type,
        planCode: type === "ATHLETE" ? "ATHLETE_FREE" : planCode,
        legalAcceptances: coreDocuments.map((d) => ({
          slug: d.slug,
          version: d.version,
          contentHash: d.contentHash,
        })),
      };
      if (returnTo) payload.returnTo = returnTo;
      if (type === "COACH" && term) {
        payload.coachDeclaration = {
          fullName: fullName.trim(),
          cpf,
          cref: cref.trim().toUpperCase(),
          region,
          category: category.trim(),
          termVersion: term.version,
          termContentHash: term.contentHash,
        };
      }

      const result = await beginSignup(payload);
      if (!result.success) {
        setError(
          result.error ??
            "Não foi possível iniciar seu cadastro. Tente novamente.",
        );
        setBusy(false);
        return;
      }
      if (authenticated) {
        router.push(
          returnTo
            ? `/auth/complete?returnTo=${encodeURIComponent(returnTo)}`
            : "/auth/complete",
        );
        return;
      }

      const callbackOrigin =
        typeof window !== "undefined" && window.location.origin
          ? window.location.origin
          : (
              process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
            ).replace(/\/+$/, "");

      const callbackURL = returnTo
        ? `${callbackOrigin}/auth/complete?returnTo=${encodeURIComponent(returnTo)}`
        : `${callbackOrigin}/auth/complete`;

      const errorCallbackURL = returnTo
        ? `${callbackOrigin}/auth?returnTo=${encodeURIComponent(returnTo)}`
        : `${callbackOrigin}/auth`;

      const oauth = await authClient.signIn.social({
        provider: "google",
        requestSignUp: true,
        callbackURL,
        errorCallbackURL,
      });
      if (oauth.error) throw new Error("oauth");
    } catch {
      setError("Não foi possível iniciar seu cadastro. Tente novamente.");
      setBusy(false);
    }
  }

  function renderCoreLegalConsent() {
    if (loadingLegalDocs) {
      return (
        <div
          role="status"
          className="mt-4 rounded-xl border border-border/60 bg-background/40 p-3 text-xs text-muted-foreground animate-pulse"
        >
          Carregando Termos de Uso e Política de Privacidade...
        </div>
      );
    }

    if (legalDocsError || coreDocuments.length === 0) {
      return (
        <div role="alert" className={`${styles.errorBlock} mt-4`}>
          <div className={styles.alert}>
            <AlertCircle size={15} />
            <span>
              Não foi possível carregar os Termos de Uso e a Política de
              Privacidade. Tente novamente para continuar.
            </span>
          </div>
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => {
              setLoadingLegalDocs(true);
              setLegalDocsError(false);
              setLegalRetry((n) => n + 1);
            }}
          >
            <RotateCcw size={13} className="mr-2 inline" />
            Tentar novamente
          </button>
        </div>
      );
    }

    return (
      <div className="mt-4 rounded-xl border border-border/80 bg-card/60 p-3.5 space-y-2.5">
        <div className="flex flex-col gap-1.5">
          {coreDocuments.map((doc) => (
            <LegalDocumentReader key={doc.slug} document={doc} />
          ))}
        </div>
        <label className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
          <input
            type="checkbox"
            required
            disabled={busy}
            checked={coreTermsAccepted}
            onChange={(e) => setCoreTermsAccepted(e.target.checked)}
            className="mt-0.5 size-4 rounded border-border text-primary focus:ring-primary shrink-0"
          />
          <span>
            Li e estou de acordo com os{" "}
            <strong className="text-foreground font-medium">
              Termos de Uso
            </strong>{" "}
            e a{" "}
            <strong className="text-foreground font-medium">
              Política de Privacidade
            </strong>{" "}
            do Trainvy.
          </span>
        </label>
      </div>
    );
  }

  const visibleSteps: Array<{ id: SignupStep; label: string }> = [
    { id: 1, label: "Perfil" },
  ];
  if (step >= 2) {
    visibleSteps.push({ id: 2, label: "Plano" });
  }
  if (step >= 3 && type === "COACH") {
    visibleSteps.push({ id: 3, label: "CREF" });
  }

  return (
    <main ref={mainRef} className={styles.content}>
      <h1 className={styles.heading}>
        Seu próximo nível
        <br />
        <span>começa aqui.</span>
      </h1>
      <p className={styles.smallLogin}>
        Já tem uma conta?{" "}
        <Link
          href={
            returnTo
              ? `/auth?returnTo=${encodeURIComponent(returnTo)}`
              : "/auth"
          }
        >
          Entrar <ArrowUpRight size={12} className="inline" />
        </Link>
      </p>
      {returnTo && (
        <div className={styles.inviteNote}>
          <Users size={16} />
          <span>
            Crie sua conta para continuar com o convite do seu personal.
          </span>
        </div>
      )}

      <nav className={styles.stepper} aria-label="Etapas do cadastro">
        {visibleSteps.map((item, idx) => {
          const isCompleted = item.id < step;
          const isCurrent = item.id === step;
          return (
            <Fragment key={item.id}>
              {idx > 0 && (
                <span
                  className={styles.stepperLine}
                  data-filled="true"
                  aria-hidden="true"
                />
              )}
              <div
                className={styles.stepperItem}
                data-state={
                  isCompleted ? "completed" : isCurrent ? "active" : "pending"
                }
              >
                {isCompleted ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => navigateToStep(item.id, "back")}
                    className={styles.stepperCircle}
                    aria-label={`Voltar para etapa ${item.id}: ${item.label}`}
                  >
                    {item.id}
                  </button>
                ) : (
                  <span
                    className={styles.stepperCircle}
                    aria-current={isCurrent ? "step" : undefined}
                  >
                    {item.id}
                  </span>
                )}
                <span className={styles.stepperText}>{item.label}</span>
              </div>
            </Fragment>
          );
        })}
      </nav>

      <div
        key={step}
        className={
          direction === "forward"
            ? styles.stepPanelForward
            : styles.stepPanelBack
        }
      >
        {step === 1 && (
          <section aria-label="Tipo de conta">
            <div className={styles.stepLabel}>
              <span>01</span> Como você vai usar o Trainvy?
            </div>
            <div
              className={styles.roleGrid}
              role="group"
              aria-label="Tipo de conta"
            >
              {(
                [
                  [
                    "ATHLETE",
                    "Quero treinar",
                    "Organize seus treinos, registre suas cargas e acompanhe sua evolução.",
                  ],
                  [
                    "COACH",
                    "Sou Personal",
                    "Organize seus alunos, acompanhe os treinos e monte planejamentos.",
                  ],
                ] as const
              ).map(([value, title, description]) => (
                <button
                  key={value}
                  data-account-type={value}
                  type="button"
                  aria-pressed={type === value}
                  disabled={busy}
                  onClick={() => chooseType(value)}
                  className={styles.roleCard}
                >
                  <span className={styles.radioMark} aria-hidden="true">
                    {type === value && <Check size={11} />}
                  </span>
                  <span className={styles.roleIcon}>
                    {value === "ATHLETE" ? (
                      <Dumbbell size={18} />
                    ) : (
                      <Users size={18} />
                    )}
                  </span>
                  <strong>{title}</strong>
                  <span>{description}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 2 && type && (
          <section
            className={styles.planSection}
            aria-label={
              type === "ATHLETE"
                ? "Conta de atleta gratuita"
                : "Planos para personal"
            }
            aria-busy={loadingPlans}
          >
            <div className={styles.stepHeaderRow}>
              <div className={styles.stepLabel}>
                <span>02</span>
                {type === "ATHLETE" ? "Seu ponto de partida" : "Escolha seu plano"}
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => navigateToStep(1, "back")}
                className={styles.backStepButton}
              >
                <ArrowLeft size={13} />
                Trocar perfil
              </button>
            </div>

            {type === "ATHLETE" ? (
              <>
                <div className={styles.freePlan}>
                  <div className={styles.freePlanTop}>
                    <h2>Grátis</h2>
                    <span className={styles.freeBadge}>SEM MENSALIDADE</span>
                  </div>
                  <p>O primeiro passo não precisa esperar.</p>
                  <ul className={styles.benefitList}>
                    {[
                      "Organize e personalize seus treinos",
                      "Registre carga, repetições e RIR por série",
                      "Acompanhe seu histórico e evolução",
                    ].map((text) => (
                      <li key={text}>
                        <Check size={13} />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>

                {renderCoreLegalConsent()}

                {error && (
                  <div role="alert" className={`${styles.alert} mt-4`}>
                    <AlertCircle size={16} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="button"
                  className={`${styles.googleButton} mt-5`}
                  aria-busy={busy}
                  disabled={busy || !isCoreTermsValid}
                  onClick={submit}
                >
                  {busy ? (
                    <Loader2 className={styles.spin} size={17} />
                  ) : authenticated ? (
                    <ShieldCheck size={18} />
                  ) : (
                    <Image
                      src="/google-icon.svg"
                      alt=""
                      width={18}
                      height={18}
                    />
                  )}
                  {busy
                    ? "Preparando cadastro..."
                    : authenticated
                      ? "Concluir cadastro"
                      : "Continuar com Google"}
                  {!busy && (
                    <ArrowUpRight size={17} className={styles.buttonArrow} />
                  )}
                </button>

                {!loadingLegalDocs && !legalDocsError && !coreTermsAccepted && (
                  <p className="text-center text-xs text-amber-500/90 mt-3">
                    Aceite os Termos de Uso e a Política de Privacidade para
                    continuar.
                  </p>
                )}
              </>
            ) : (
              <>
                {loadingPlans ? (
                  <div role="status" className={styles.planLoader}>
                    <Loader2 size={17} className={styles.spin} />
                    Carregando planos...
                  </div>
                ) : planError ? (
                  <div role="alert" className={styles.errorBlock}>
                    <div className={styles.alert}>
                      <AlertCircle size={15} />
                      <span>
                        Não foi possível carregar os planos. Tente novamente
                        para ver as opções disponíveis.
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.retryButton}
                      onClick={() => {
                        setLoadingPlans(true);
                        setPlanError(false);
                        setRetry((n) => n + 1);
                      }}
                    >
                      <RotateCcw size={13} className="mr-2 inline" />
                      Tentar novamente
                    </button>
                  </div>
                ) : plans.length === 0 ? (
                  <p className={styles.emptyPlans}>
                    Nenhum plano disponível no momento. Você pode voltar mais
                    tarde ou começar com uma conta de atleta.
                  </p>
                ) : (
                  <div className={styles.plansGrid}>
                    {plans.map((plan) => (
                      <button
                        key={plan.code}
                        data-plan-code={plan.code}
                        type="button"
                        aria-pressed={planCode === plan.code}
                        disabled={busy}
                        onClick={() => setPlanCode(plan.code)}
                        className={styles.planCard}
                      >
                        <span className={styles.radioMark} aria-hidden="true">
                          {planCode === plan.code && <Check size={11} />}
                        </span>
                        <strong>{plan.name}</strong>
                        <span className={styles.trialBadge}>
                          30 DIAS GRÁTIS
                        </span>
                        <div className={styles.planPriceRow}>
                          <span className={styles.planPrice}>
                            {new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: plan.currency,
                            }).format(plan.monthlyPriceInCents / 100)}
                          </span>
                          <small className={styles.planPeriod}>/ mês</small>
                        </div>
                        {plan.annualPriceInCents != null && (
                          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            ou{" "}
                            {new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: plan.currency,
                            }).format(plan.annualPriceInCents / 100)}
                            /ano · 2 meses grátis
                          </span>
                        )}
                        {plan.description && (
                          <span className={styles.planDescription}>
                            {plan.description}
                          </span>
                        )}
                        <span className={styles.planEntitlements}>
                          {plan.entitlements
                            .filter(
                              (e) =>
                                e.entitlement !== "WORKOUT_PLAN_LIMIT" &&
                                e.entitlement !== "WORKOUT_DAY_LIMIT",
                            )
                            .map((e) => (
                              <span key={e.entitlement}>
                                <Check size={11} />
                                <span>
                                  {e.entitlement === "MANAGE_ATHLETES"
                                    ? e.limitValue != null
                                      ? `Até ${e.limitValue} alunos`
                                      : "Alunos ilimitados"
                                    : `${labels[e.entitlement] ?? e.entitlement}${e.limitValue != null ? `: ${e.limitValue}` : ""}`}
                                </span>
                              </span>
                            ))}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <p className={styles.plansNote}>
                  Seu cadastro inclui 30 dias de teste grátis com acesso total a
                  todos os recursos. Sem cobrança imediata.
                </p>

                <button
                  type="button"
                  disabled={
                    busy || loadingPlans || planError || !planCode
                  }
                  onClick={() => navigateToStep(3, "forward")}
                  className={`${styles.primaryButton} mt-5`}
                >
                  Continuar
                  <ArrowRight size={17} className={styles.buttonArrow} />
                </button>
              </>
            )}
          </section>
        )}

        {step === 3 && type === "COACH" && (
          <section aria-label="Habilitação profissional obrigatória">
            <div className={styles.stepHeaderRow}>
              <div className={styles.stepLabel}>
                <span>03</span> Habilitação profissional (CREF)
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => navigateToStep(2, "back")}
                className={styles.backStepButton}
              >
                <ArrowLeft size={13} />
                Trocar plano
              </button>
            </div>

            <div className="space-y-4 rounded-2xl border border-border/80 bg-card/60 p-5 shadow-xs">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Para atuar e prescrever treinos como Personal Trainer, informe
                suas credenciais profissionais e declare a responsabilidade
                técnica.
              </p>

              <div className="grid gap-3.5">
                <label className="grid gap-1 text-xs font-semibold text-foreground">
                  Nome completo
                  <input
                    type="text"
                    required
                    disabled={busy}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Seu nome completo"
                    minLength={5}
                    maxLength={180}
                    className="rounded-lg border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs font-semibold text-foreground">
                    CPF
                    <input
                      type="text"
                      required
                      disabled={busy}
                      inputMode="numeric"
                      autoComplete="off"
                      value={cpf}
                      onChange={(e) => setCpf(maskCpf(e.target.value))}
                      placeholder="000.000.000-00"
                      maxLength={14}
                      className="rounded-lg border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none"
                    />
                    {cpf.length > 0 && !isCpfValid && (
                      <span className="text-[11px] text-destructive font-normal">
                        CPF inválido
                      </span>
                    )}
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-foreground">
                      CREF (ex: 123456-G)
                      <input
                        type="text"
                        required
                        disabled={busy}
                        autoCapitalize="characters"
                        autoComplete="off"
                        value={cref}
                        onChange={(e) => setCref(maskCref(e.target.value))}
                        placeholder="123456-G"
                        maxLength={8}
                        className="w-full min-w-0 rounded-lg border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none"
                      />
                      {cref.length > 0 && !isCrefValid && (
                        <span className="text-[11px] text-destructive font-normal">
                          Formato inválido
                        </span>
                      )}
                    </label>
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-foreground">
                      UF do registro
                      <select
                        required
                        disabled={busy}
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="w-full min-w-0 rounded-lg border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                      >
                        <option value="">UF</option>
                        {states.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                <label className="grid gap-1 text-xs font-semibold text-foreground">
                  Categoria / Habilitação
                  <input
                    type="text"
                    required
                    disabled={busy}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Ex.: Graduado (Bacharelado)"
                    minLength={3}
                    maxLength={160}
                    className="rounded-lg border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none"
                  />
                </label>

                {term ? (
                  <div className="rounded-xl border border-border/80 bg-background/60 p-3.5 space-y-2.5">
                    <LegalDocumentReader
                      document={{
                        ...term,
                        title:
                          "Declaração de Habilitação e Responsabilidade Técnica",
                      }}
                    />
                    <label className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
                      <input
                        type="checkbox"
                        required
                        disabled={busy}
                        checked={termAccepted}
                        onChange={(e) => setTermAccepted(e.target.checked)}
                        className="mt-0.5 size-4 rounded border-border text-primary focus:ring-primary shrink-0"
                      />
                      <span>
                        Declaro sob as penas da lei que possuo registro ativo no
                        CREF informado e assumo responsabilidade técnica
                        exclusiva pelas prescrições realizadas.
                      </span>
                    </label>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border/60 bg-background/40 p-3 text-xs text-muted-foreground animate-pulse">
                    Carregando termo de responsabilidade técnica...
                  </div>
                )}
              </div>
            </div>

            {renderCoreLegalConsent()}

            {error && (
              <div role="alert" className={`${styles.alert} mt-4`}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              className={`${styles.googleButton} mt-5`}
              aria-busy={busy}
              disabled={busy || !isCoachFormValid}
              onClick={submit}
            >
              {busy ? (
                <Loader2 className={styles.spin} size={17} />
              ) : authenticated ? (
                <ShieldCheck size={18} />
              ) : (
                <Image src="/google-icon.svg" alt="" width={18} height={18} />
              )}
              {busy
                ? "Preparando cadastro..."
                : authenticated
                  ? "Concluir cadastro"
                  : "Continuar com Google"}
              {!busy && (
                <ArrowUpRight size={17} className={styles.buttonArrow} />
              )}
            </button>

            {!isCoachFormValid && (
              <p className="text-center text-xs text-amber-500/90 mt-3">
                Preencha seus dados profissionais (CREF) e aceite os termos
                obrigatórios para continuar.
              </p>
            )}
          </section>
        )}
      </div>

      <p className={styles.terms}>
        Consulte nossos <Link href="/termos">Termos de Uso</Link> e{" "}
        <Link href="/privacidade">Política de Privacidade</Link>.
      </p>
    </main>
  );
}
