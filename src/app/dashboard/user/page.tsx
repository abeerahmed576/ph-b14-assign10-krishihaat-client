"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Scale, Truck, Wallet } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getUserStats, type UserStats } from "@/lib/api";
import { formatBDT } from "@/lib/format";

export default function UserOverviewPage() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getUserStats()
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
        A quick look at your harvest pre-orders and spending.
      </p>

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
            icon={<ClipboardList className="size-4" aria-hidden />}
            label="Total Orders"
            value={String(stats.totalOrders)}
          />
          <StatCard
            icon={<Truck className="size-4" aria-hidden />}
            label="Active Orders"
            value={String(stats.activeOrders)}
            subLabel="Confirmed + dispatched"
          />
          <StatCard
            icon={<Scale className="size-4" aria-hidden />}
            label="Total Kg Purchased"
            value={`${stats.totalKgPurchased} kg`}
            subLabel="from paid orders"
          />
          <StatCard
            icon={<Wallet className="size-4" aria-hidden />}
            label="Total Spent"
            value={formatBDT(stats.totalSpent)}
            subLabel="from paid orders"
          />
        </section>
      ) : null}
    </div>
  );
}
