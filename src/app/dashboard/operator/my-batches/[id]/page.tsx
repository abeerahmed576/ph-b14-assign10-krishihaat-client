"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  MapPin,
  Package,
  Scale,
  Sprout,
  Wallet,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  getBatchOrders,
  type BatchOrdersResponse,
  type Order,
} from "@/lib/api";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

function BuyerInfo({ order }: { order: Order }) {
  return (
    <div className="min-w-0">
      <p className="font-medium text-foreground">{order.buyerName}</p>
      <p className="truncate text-xs text-muted-foreground">
        {order.buyerEmail}
      </p>
      {order.createdAt ? (
        <p className="text-xs text-muted-foreground">
          {formatDateTime(order.createdAt)}
        </p>
      ) : null}
    </div>
  );
}

function DeliveryInfo({ order }: { order: Order }) {
  return (
    <div className="min-w-0">
      <p className="font-medium text-foreground">{order.deliveryDistrict}</p>
      <p className="line-clamp-2 text-xs text-muted-foreground">
        {order.deliveryAddress}
      </p>
    </div>
  );
}

export default function BatchOrdersPage() {
  const params = useParams();
  const batchIdParam = params?.id;
  const batchId = Array.isArray(batchIdParam)
    ? (batchIdParam[0] ?? "")
    : (batchIdParam ?? "");

  const [data, setData] = useState<BatchOrdersResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!batchId) return;
    const controller = new AbortController();
    getBatchOrders(batchId, controller.signal)
      .then((fetched) => {
        setData(fetched);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load this batch's orders. Please try again.",
        );
      });
    return () => controller.abort();
  }, [batchId, retryCount]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href="/dashboard/operator/my-batches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> Back to My Batches
      </Link>

      {!data && !errorMessage ? (
        <div className="mt-6 space-y-4" aria-label="Loading batch orders">
          <Skeleton className="h-28 w-full rounded-lg" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            Couldn&apos;t load this batch
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {errorMessage}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full px-5"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try again
            </Button>
            <Link
              href="/dashboard/operator/my-batches"
              className={cn(buttonVariants(), "h-10 rounded-full px-5")}
            >
              Back to My Batches
            </Link>
          </div>
        </div>
      ) : data ? (
        <>
          <section className="mt-6 flex flex-col gap-4 rounded-lg border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center">
            <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-44">
              {data.batch.image ? (
                <Image
                  src={data.batch.image}
                  alt={data.batch.title}
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center text-muted-foreground">
                  <Sprout className="size-8" aria-hidden />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                {data.batch.cropName}
                {data.batch.category ? ` · ${data.batch.category}` : ""}
              </p>
              <h2 className="mt-1 text-xl font-bold text-foreground">
                {data.batch.title}
              </h2>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-4" aria-hidden /> Harvest:{" "}
                  {formatDate(data.batch.harvestDate)}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden />{" "}
                  {data.batch.district}
                </span>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
              <StatusBadge status={data.batch.status} />
              {data.batch.status === "open" && data.batch.availableKg <= 0 ? (
                <StatusBadge status="soldout" />
              ) : null}
            </div>
          </section>

          <section
            aria-label="Batch summary"
            className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4"
          >
            <StatCard
              icon={<ClipboardList className="size-4" aria-hidden />}
              label="Total Orders"
              value={String(data.summary.totalOrders)}
            />
            <StatCard
              icon={<Scale className="size-4" aria-hidden />}
              label="Total Kg Sold"
              value={`${data.summary.totalKgSold} kg`}
              subLabel={formatBDT(data.batch.pricePerKg) + " per kg"}
            />
            <StatCard
              icon={<Package className="size-4" aria-hidden />}
              label="Kg Left"
              value={`${data.summary.kgLeft} kg`}
              subLabel={`of ${data.batch.totalKg} kg total`}
            />
            <StatCard
              icon={<Wallet className="size-4" aria-hidden />}
              label="Revenue"
              value={formatBDT(data.summary.revenue)}
              subLabel="from paid orders"
            />
          </section>

          {data.orders.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
                <ClipboardList className="size-7" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                No orders yet
              </h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Buyers haven&apos;t placed any pre-orders for this batch yet. It
                will appear here as soon as the first order comes in.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-6 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      <th scope="col" className="px-4 py-3">
                        Buyer
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Phone
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Delivery
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Quantity
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Amount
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
                    {data.orders.map((order) => (
                      <tr
                        key={order._id}
                        className="align-middle transition-colors hover:bg-muted/40"
                      >
                        <td className="px-4 py-3">
                          <BuyerInfo order={order} />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                          {order.buyerPhone ?? "—"}
                        </td>
                        <td className="max-w-56 px-4 py-3">
                          <DeliveryInfo order={order} />
                        </td>
                        <td className="px-4 py-3 font-medium whitespace-nowrap text-foreground">
                          {order.quantityKg} kg
                        </td>
                        <td className="px-4 py-3 font-medium whitespace-nowrap text-foreground">
                          {formatBDT(order.totalAmount)}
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

              <div className="mt-6 space-y-4 md:hidden">
                {data.orders.map((order) => (
                  <article
                    key={order._id}
                    className="rounded-lg border border-border bg-card p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <BuyerInfo order={order} />
                      <div className="flex flex-col items-end gap-1">
                        <StatusBadge status={order.status} />
                        <StatusBadge status={order.paymentStatus} />
                      </div>
                    </div>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Phone</dt>
                        <dd className="font-medium text-foreground">
                          {order.buyerPhone ?? "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="shrink-0 text-muted-foreground">
                          Delivery
                        </dt>
                        <dd className="text-right font-medium text-foreground">
                          {order.deliveryDistrict}
                          <span className="block text-xs font-normal text-muted-foreground">
                            {order.deliveryAddress}
                          </span>
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Quantity</dt>
                        <dd className="font-medium text-foreground">
                          {order.quantityKg} kg
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Amount</dt>
                        <dd className="font-medium text-foreground">
                          {formatBDT(order.totalAmount)}
                        </dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            </>
          )}
        </>
      ) : null}
    </div>
  );
}
