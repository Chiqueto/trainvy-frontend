import { BottomNav } from "@/app/_components/bottom-nav";

export default function AthleteSubscriptionLoading() {
  return (
    <div className="flex min-h-svh min-w-0 flex-col bg-background pb-24">
      <div className="trainvy-page flex h-[68px] items-center justify-between border-b border-border/60 px-5">
        <div className="flex items-center gap-3">
          <div className="size-10 animate-pulse rounded-full bg-muted/60" />
          <div className="h-6 w-24 animate-pulse rounded bg-muted/60" />
        </div>
        <div className="size-9 animate-pulse rounded-full bg-muted/50" />
      </div>

      <main className="trainvy-page mx-auto flex w-full flex-col gap-5 px-5 py-5 animate-pulse">
        <div className="h-36 w-full rounded-3xl border border-border/60 bg-card/60" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-56 rounded-2xl border border-border/60 bg-card/60" />
          <div className="h-56 rounded-2xl border border-border/60 bg-card/60" />
        </div>
      </main>

      <BottomNav activePage="profile" />
    </div>
  );
}
