"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBasket, Sprout } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { getMyOrders, type Order } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "", label: "All Orders" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
] as const;

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getMyOrders(statusFilter || undefined, controller.signal)
      .then((fetched) => {
        setOrders(fetched);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load your orders. Please try again.",
        );
      });
    return () => controller.abort();
  }, [statusFilter, retryCount]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            My Orders
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your harvest pre-orders from payment to delivery.
          </p>
        </div>
        <div className="w-48">
          <Select
            aria-label="Filter orders by status"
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

      {!orders && !errorMessage ? (
        <div className="mt-6 space-y-3" aria-label="Loading your orders">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">
            Couldn&apos;t load your orders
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
      ) : orders && orders.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
            <ShoppingBasket className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            {statusFilter ? "No orders with this status" : "No orders yet"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {statusFilter
              ? "None of your pre-orders currently have this status. Try a different filter."
              : "You haven't pre-ordered any harvests yet. Browse open harvest batches to get started."}
          </p>
          {statusFilter ? (
            <Button
              type="button"
              variant="outline"
              className="mt-5 h-10 rounded-full px-5"
              onClick={() => setStatusFilter("")}
            >
              Show all orders
            </Button>
          ) : (
            <Link
              href="/batches"
              className={cn(buttonVariants(), "mt-5 h-10 rounded-full px-5")}
            >
              Browse Harvests
            </Link>
          )}
        </div>
      ) : orders ? (
        <>
          <p className="mt-4 text-sm text-muted-foreground" role="status">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
            {statusFilter ? ` with status “${statusFilter}”` : " in total"}
          </p>

          <div className="mt-4 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-3">
                    Order
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Farm
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Quantity
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Total Amount
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Harvest Date
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Order Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Payment Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="align-middle transition-colors hover:bg-muted/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {order.image ? (
                            <Image
                              src={order.image}
                              alt={order.batchTitle}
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
                        <div className="min-w-0">
                          <span className="line-clamp-2 font-medium text-foreground">
                            {order.batchTitle}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {order.cropName}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {order.farmName || "—"}
                    </td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap text-foreground">
                      {order.quantityKg} kg
                    </td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap text-foreground">
                      {formatBDT(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {formatDate(order.harvestDate)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-4 md:hidden">
            {orders.map((order) => (
              <article
                key={order._id}
                className="rounded-lg border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {order.image ? (
                      <Image
                        src={order.image}
                        alt={order.batchTitle}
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
                      {order.batchTitle}
                    </h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {order.cropName}
                      {order.farmName ? ` · ${order.farmName}` : ""}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <StatusBadge status={order.status} />
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">Quantity</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {order.quantityKg} kg
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">Amount</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {formatBDT(order.totalAmount)}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">Harvest</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {formatDate(order.harvestDate)}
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
