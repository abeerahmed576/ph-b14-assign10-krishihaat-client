"use client";

import { useEffect, useState } from "react";
import { Layers, Tractor, Users, Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminStats, type AdminStats } from "@/lib/api";
import { formatBDT } from "@/lib/format";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getAdminStats()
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
            : "Could not load the overview. Please try again.",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight text-foreground">Platform Overview</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        KrishiHaat at a glance — users, batches and revenue.
      </p>

      {!stats && !errorMessage ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading">
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
          <Skeleton className="mt-6 h-96 w-full rounded-lg" />
        </>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">Couldn&apos;t load the overview</h3>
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
        <>
          <section aria-label="Platform statistics" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<Users className="size-4" aria-hidden />}
              label="Total Users"
              value={String(stats.totalUsers)}
            />
            <StatCard
              icon={<Tractor className="size-4" aria-hidden />}
              label="Total Operators"
              value={String(stats.totalOperators)}
              subLabel={`${stats.pendingOperators} waiting for verification`}
            />
            <StatCard
              icon={<Layers className="size-4" aria-hidden />}
              label="Total Batches"
              value={String(stats.totalBatches)}
            />
            <StatCard
              icon={<Wallet className="size-4" aria-hidden />}
              label="Total Revenue"
              value={formatBDT(stats.totalRevenue)}
              subLabel="completed payments"
            />
          </section>

          <section
            aria-label="Revenue by crop category"
            className="mt-6 rounded-lg border border-border bg-card p-5 shadow-sm"
          >
            <h3 className="text-base font-semibold text-foreground">Revenue by Crop Category</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Completed payments grouped by crop category.
            </p>
            {stats.revenueByCategory.length === 0 ? (
              <p className="py-14 text-center text-sm text-muted-foreground">
                No completed payments yet — revenue by category will appear here.
              </p>
            ) : (
              <div className="mt-4 h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.revenueByCategory}
                    margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--border)"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="category"
                      tickLine={false}
                      axisLine={{ stroke: "var(--border)" }}
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={92}
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                      tickFormatter={(value: number) => formatBDT(value)}
                    />
                    <Tooltip
                      cursor={{ fill: "var(--muted)" }}
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "0.5rem",
                        color: "var(--popover-foreground)",
                      }}
                      labelStyle={{ color: "var(--muted-foreground)" }}
                      itemStyle={{ color: "var(--foreground)" }}
                      formatter={(value: unknown) => [formatBDT(Number(value ?? 0)), "Revenue"]}
                    />
                    <Bar
                      dataKey="revenue"
                      name="Revenue"
                      fill="var(--chart-1)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={56}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
