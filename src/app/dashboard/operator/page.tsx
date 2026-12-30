"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Layers, Scale, Sprout, Wallet } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { getOperatorStats, type OperatorStats } from "@/lib/api";
import { formatBDT } from "@/lib/format";

export default function OperatorOverviewPage() {
  const { data: session } = useSession();
  const isVerified = session?.user?.isVerified === true;

  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getOperatorStats()
      .then((fetched) => {
        if (cancelled) return;
        setStats(fetched);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load your overview. Please try again.",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight text-foreground">Your Overview</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        How your harvest batches are performing.
      </p>

      {!isVerified ? (
        <div className="mt-6 flex items-start gap-3 rounded-lg bg-(--status-pending-bg) p-4 text-(--status-pending-fg)">
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">Your account is waiting for admin verification</p>
            <p className="mt-0.5 text-sm">
              Your account is waiting for admin verification. You can create batches after you are
              verified.
            </p>
          </div>
        </div>
      ) : null}

      {!stats && !errorMessage ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading">
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
        </div>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">Couldn&apos;t load your overview</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{errorMessage}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-5 h-10 rounded-full px-5"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </Button>
        </div>
      ) : stats ? (
        <section aria-label="Your statistics" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<Layers className="size-4" aria-hidden />}
            label="Total Batches"
            value={String(stats.totalBatches)}
          />
          <StatCard
            icon={<Sprout className="size-4" aria-hidden />}
            label="Open Batches"
            value={String(stats.openBatches)}
          />
          <StatCard
            icon={<Scale className="size-4" aria-hidden />}
            label="Total Kg Sold"
            value={`${stats.totalKgSold} kg`}
            subLabel="from paid orders"
          />
          <StatCard
            icon={<Wallet className="size-4" aria-hidden />}
            label="Total Revenue"
            value={formatBDT(stats.totalRevenue)}
            subLabel="completed payments"
          />
        </section>
      ) : null}
    </div>
  );
}
