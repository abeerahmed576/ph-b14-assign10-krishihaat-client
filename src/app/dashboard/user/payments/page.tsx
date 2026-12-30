"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { getMyPayments, type Transaction } from "@/lib/api";
import { formatBDT, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function UserPaymentsPage() {
  const [payments, setPayments] = useState<Transaction[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getMyPayments(controller.signal)
      .then((fetched) => {
        setPayments(fetched);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load your payment history. Please try again.",
        );
      });
    return () => controller.abort();
  }, [retryCount]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight text-foreground">Payment History</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Every payment you&apos;ve made for harvest pre-orders.
      </p>

      {!payments && !errorMessage ? (
        <div className="mt-6 space-y-3" aria-label="Loading payment history">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">
            Couldn&apos;t load your payment history
          </h3>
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
      ) : payments && payments.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
            <ReceiptText className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">No payments yet</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            When you pre-order a harvest, your payment records will appear here.
          </p>
          <Link
            href="/batches"
            className={cn(buttonVariants(), "mt-5 h-10 rounded-full px-5")}
          >
            Browse Harvests
          </Link>
        </div>
      ) : payments ? (
        <>
          <p className="mt-4 text-sm text-muted-foreground" role="status">
            {payments.length} {payments.length === 1 ? "payment" : "payments"} in total
          </p>

          <div className="mt-4 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-3">Crop</th>
                  <th scope="col" className="px-4 py-3">Amount</th>
                  <th scope="col" className="px-4 py-3">Transaction ID</th>
                  <th scope="col" className="px-4 py-3">Method</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((payment) => (
                  <tr key={payment._id} className="align-middle transition-colors hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium text-foreground">{payment.cropName}</td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap text-foreground">
                      {formatBDT(payment.amount)}
                    </td>
                    <td className="max-w-48 px-4 py-3 text-xs break-all text-muted-foreground">
                      {payment.tranId}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground uppercase">
                      {payment.cardType}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {payment.createdAt ? formatDateTime(payment.createdAt) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-4 md:hidden">
            {payments.map((payment) => (
              <article
                key={payment._id}
                className="rounded-lg border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground">{payment.cropName}</h3>
                    <p className="mt-0.5 text-xs break-all text-muted-foreground">
                      {payment.tranId}
                    </p>
                  </div>
                  <StatusBadge status={payment.status} />
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Amount</dt>
                    <dd className="font-medium text-foreground">{formatBDT(payment.amount)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Method</dt>
                    <dd className="font-medium text-foreground uppercase">{payment.cardType}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Date</dt>
                    <dd className="font-medium text-foreground">
                      {payment.createdAt ? formatDateTime(payment.createdAt) : "—"}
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
