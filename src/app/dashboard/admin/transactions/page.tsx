"use client";

import { useEffect, useState } from "react";
import { ReceiptText, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  getAdminTransactions,
  type AdminTransactionsResponse,
} from "@/lib/api";
import { formatBDT, formatDateTime } from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "complete", label: "Complete" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export default function AdminTransactionsPage() {
  const [data, setData] = useState<AdminTransactionsResponse | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getAdminTransactions(statusFilter || undefined, controller.signal)
      .then((fetched) => {
        setData(fetched);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load transactions. Please try again.",
        );
      });
    return () => controller.abort();
  }, [statusFilter, retryCount]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Transactions
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Every payment record across the platform.
          </p>
        </div>
        <div className="w-48">
          <Select
            aria-label="Filter transactions by status"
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

      {data ? (
        <div className="mt-6 flex items-center gap-4 rounded-lg border border-border bg-card p-4 shadow-sm sm:p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
            <Wallet className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm text-muted-foreground">
              Total Revenue (completed payments)
            </p>
            <p className="text-2xl font-bold text-foreground">
              {formatBDT(data.totalRevenue)}
            </p>
          </div>
        </div>
      ) : null}

      {!data && !errorMessage ? (
        <div className="mt-6 space-y-3" aria-label="Loading transactions">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">
            Couldn&apos;t load transactions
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
      ) : data && data.transactions.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
            <ReceiptText className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            {statusFilter
              ? "No transactions with this status"
              : "No transactions yet"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {statusFilter
              ? "No payments currently have this status. Try a different filter."
              : "Payments from buyer pre-orders will appear here."}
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
      ) : data ? (
        <>
          <p className="mt-4 text-sm text-muted-foreground" role="status">
            {data.transactions.length}{" "}
            {data.transactions.length === 1 ? "transaction" : "transactions"}
            {statusFilter ? ` with status “${statusFilter}”` : " in total"}
          </p>

          <div className="mt-4 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-3">
                    Transaction ID
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Buyer
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Operator
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Crop
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Amount
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Method
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.transactions.map((transaction) => (
                  <tr
                    key={transaction._id}
                    className="align-middle transition-colors hover:bg-muted/40"
                  >
                    <td className="max-w-44 px-4 py-3 text-xs break-all text-muted-foreground">
                      {transaction.tranId}
                    </td>
                    <td className="max-w-44 px-4 py-3 break-all text-foreground">
                      {transaction.buyerEmail}
                    </td>
                    <td className="max-w-44 px-4 py-3 break-all text-muted-foreground">
                      {transaction.operatorEmail}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-foreground">
                      {transaction.cropName}
                    </td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap text-foreground">
                      {formatBDT(transaction.amount)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground uppercase">
                      {transaction.cardType}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={transaction.status} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {transaction.createdAt
                        ? formatDateTime(transaction.createdAt)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-4 md:hidden">
            {data.transactions.map((transaction) => (
              <article
                key={transaction._id}
                className="rounded-lg border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground">
                      {transaction.cropName}
                    </h3>
                    <p className="mt-0.5 text-xs break-all text-muted-foreground">
                      {transaction.tranId}
                    </p>
                  </div>
                  <StatusBadge status={transaction.status} />
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Amount</dt>
                    <dd className="font-medium text-foreground">
                      {formatBDT(transaction.amount)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Method</dt>
                    <dd className="font-medium text-foreground uppercase">
                      {transaction.cardType}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted-foreground">Buyer</dt>
                    <dd className="text-right break-all font-medium text-foreground">
                      {transaction.buyerEmail}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted-foreground">Operator</dt>
                    <dd className="text-right break-all font-medium text-foreground">
                      {transaction.operatorEmail}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Date</dt>
                    <dd className="font-medium text-foreground">
                      {transaction.createdAt
                        ? formatDateTime(transaction.createdAt)
                        : "—"}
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
