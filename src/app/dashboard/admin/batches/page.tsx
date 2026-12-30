"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { getAdminBatches, type Batch } from "@/lib/api";
import { formatDate } from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

function soldKg(batch: Batch): number {
  return Math.max(0, batch.totalKg - batch.availableKg);
}

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getAdminBatches(statusFilter || undefined, controller.signal)
      .then((fetched) => {
        setBatches(fetched);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load batches. Please try again.",
        );
      });
    return () => controller.abort();
  }, [statusFilter, retryCount]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            All Batches
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Every harvest batch on KrishiHaat, across all operators.
          </p>
        </div>
        <div className="w-48">
          <Select
            aria-label="Filter batches by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {!batches && !errorMessage ? (
        <div className="mt-6 space-y-3" aria-label="Loading batches">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">
            Couldn&apos;t load batches
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {errorMessage}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-5 h-10 rounded-full px-5"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </Button>
        </div>
      ) : batches && batches.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
            <Sprout className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            {statusFilter
              ? "No batches with this status"
              : "No harvest batches yet"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {statusFilter
              ? "No harvest batches currently have this status. Try a different filter."
              : "Operators haven't created any harvest batches yet."}
          </p>
          {statusFilter ? (
            <Button
              type="button"
              variant="outline"
              className="mt-5 h-10 rounded-full px-5"
              onClick={() => setStatusFilter("")}
            >
              Show all statuses
            </Button>
          ) : null}
        </div>
      ) : batches ? (
        <>
          <p className="mt-4 text-sm text-muted-foreground" role="status">
            {batches.length} {batches.length === 1 ? "batch" : "batches"}
            {statusFilter ? ` with status “${statusFilter}”` : " in total"}
          </p>

          <div className="mt-4 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-3">
                    Batch
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Operator
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Crop
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Harvest Date
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Sold / Total
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {batches.map((batch) => (
                  <tr
                    key={batch._id}
                    className="align-middle transition-colors hover:bg-muted/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative aspect-16/10 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {batch.image ? (
                            <Image
                              src={batch.image}
                              alt={batch.title}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="grid h-full place-items-center text-muted-foreground">
                              <Sprout className="size-5" aria-hidden />
                            </div>
                          )}
                        </div>
                        <span className="line-clamp-2 max-w-52 font-medium text-foreground">
                          {batch.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">
                        {batch.operatorName || "—"}
                      </span>
                      {batch.farmName ? (
                        <span className="block text-xs text-muted-foreground">
                          {batch.farmName}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">
                        {batch.cropName}
                      </span>
                      {batch.category ? (
                        <span className="block text-xs text-muted-foreground">
                          {batch.category}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {formatDate(batch.harvestDate)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {soldKg(batch)} / {batch.totalKg} kg
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-end gap-1">
                        <StatusBadge status={batch.status} />
                        {batch.status === "open" && batch.availableKg <= 0 ? (
                          <StatusBadge status="soldout" />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-4 md:hidden">
            {batches.map((batch) => (
              <article
                key={batch._id}
                className="rounded-lg border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {batch.image ? (
                      <Image
                        src={batch.image}
                        alt={batch.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-muted-foreground">
                        <Sprout className="size-5" aria-hidden />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 font-semibold text-foreground">
                      {batch.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {batch.cropName}
                      {batch.category ? ` · ${batch.category}` : ""}
                    </p>
                    <div className="mt-2 flex flex-col items-start gap-1">
                      <StatusBadge status={batch.status} />
                      {batch.status === "open" && batch.availableKg <= 0 ? (
                        <StatusBadge status="soldout" />
                      ) : null}
                    </div>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">Operator</dt>
                    <dd className="mt-0.5 truncate font-medium text-foreground">
                      {batch.operatorName || "—"}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">Harvest</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {formatDate(batch.harvestDate)}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">
                      Sold / Total
                    </dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {soldKg(batch)} / {batch.totalKg} kg
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
