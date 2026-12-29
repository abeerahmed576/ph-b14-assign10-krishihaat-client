"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import PaymentResultMessage from "@/components/payment/PaymentResultMessage";
import { useSession } from "@/lib/auth-client";
import { getOrderById, type Order } from "@/lib/api";
import { formatBDT, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium text-foreground">{children}</dd>
    </div>
  );
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const refundPendingParam = searchParams.get("refund") === "pending";
  const { data: session, isPending } = useSession();

  const [order, setOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (isPending || !session?.user || !orderId) return;
    let cancelled = false;

    getOrderById(orderId)
      .then((fetched) => {
        if (cancelled) return;
        if (fetched) {
          setOrder(fetched);
        } else {
          setErrorMessage("We couldn't find this order. Please check your orders page.");
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load your order details. Please check your orders page.",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [isPending, session?.user, orderId, retryCount]);

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-16 sm:py-20" aria-label="Loading">
        <div className="flex flex-col items-center">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="mt-6 h-8 w-56" />
          <Skeleton className="mt-3 h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="mt-8 h-64 w-full rounded-lg" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <PaymentResultMessage
        tone="success"
        title="Payment successful"
        message="Your payment was completed. Log in to view your order details and track your harvest."
      >
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/login?redirectTo=${encodeURIComponent("/dashboard/user/orders")}`}
            className={cn(buttonVariants(), "h-11 rounded-full px-6")}
          >
            Login
          </Link>
          <Link
            href="/batches"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full px-6")}
          >
            Browse Harvests
          </Link>
        </div>
      </PaymentResultMessage>
    );
  }

  if (!orderId || errorMessage) {
    return (
      <PaymentResultMessage
        tone="success"
        title="Payment successful"
        message={
          errorMessage ??
          "Your payment was completed, but we couldn't find the order details for this payment."
        }
      >
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {errorMessage ? (
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-full px-6"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try again
            </Button>
          ) : null}
          <Link
            href="/dashboard/user/orders"
            className={cn(buttonVariants(), "h-11 rounded-full px-6")}
          >
            My Orders
          </Link>
        </div>
      </PaymentResultMessage>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-16 sm:py-20" aria-label="Loading">
        <div className="flex flex-col items-center">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="mt-6 h-8 w-56" />
          <Skeleton className="mt-3 h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="mt-8 h-64 w-full rounded-lg" />
      </div>
    );
  }

  const isRefundPending = refundPendingParam || order.paymentStatus === "refund_pending";

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16 sm:py-20">
      <PaymentResultMessage
        tone={isRefundPending ? "warning" : "success"}
        title={isRefundPending ? "Refund pending" : "Payment successful"}
        message={
          isRefundPending
            ? "This harvest sold out while your payment was being completed, so your amount will be refunded. Please check your payment history for updates."
            : "Thank you! Your pre-order is confirmed — the farmer will dispatch it after harvest, and you can track it from your orders."
        }
      >
        <span />
      </PaymentResultMessage>

      <dl className="mt-8 divide-y divide-border rounded-lg border border-border bg-card px-5 py-2">
        <DetailRow label="Batch">{order.batchTitle}</DetailRow>
        <DetailRow label="Crop">{order.cropName}</DetailRow>
        <DetailRow label="Quantity">{order.quantityKg} kg</DetailRow>
        <DetailRow label="Amount">{formatBDT(order.totalAmount)}</DetailRow>
        <DetailRow label="Transaction ID">{order.tranId}</DetailRow>
        <DetailRow label="Order Status">
          <StatusBadge status={order.status} />
        </DetailRow>
        <DetailRow label="Payment Status">
          <StatusBadge status={order.paymentStatus} />
        </DetailRow>
        {order.createdAt ? (
          <DetailRow label="Order Date">{formatDateTime(order.createdAt)}</DetailRow>
        ) : null}
      </dl>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/user/orders"
          className={cn(buttonVariants(), "h-11 rounded-full px-6")}
        >
          My Orders
        </Link>
        <Link
          href={`/batches/${order.batchId}`}
          className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full px-6")}
        >
          Back to Batch
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-xl px-4 py-16 sm:py-20" aria-label="Loading">
          <Skeleton className="mx-auto h-64 w-full rounded-lg" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
