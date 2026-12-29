import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Scale,
  Sprout,
  Tag,
  Tractor,
  Truck,
  UserRound,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { getBatchById, type Batch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const batch = await getBatchById(id);
    if (!batch) return { title: "Batch Not Found | KrishiHaat" };
    return {
      title: `${batch.title} | KrishiHaat`,
      description:
        batch.description?.slice(0, 160) ||
        `Pre-order ${batch.cropName} from ${batch.district} on KrishiHaat.`,
    };
  } catch {
    return { title: "Harvest Batch | KrishiHaat" };
  }
}

function isDateInPast(date: Date): boolean {
  return date.getTime() < Date.now();
}

function LoadError({ id }: { id: string }) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-foreground">Couldn&apos;t load this batch</h1>
      <p className="mt-2 text-muted-foreground">
        Something went wrong while loading this harvest batch. Please try again.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={`/batches/${id}`}
          className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-full px-5")}
        >
          Try again
        </Link>
        <Link href="/batches" className={cn(buttonVariants(), "h-10 rounded-full px-5")}>
          Browse all batches
        </Link>
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </dt>
      <dd className="text-right text-sm font-medium text-foreground">{children}</dd>
    </div>
  );
}

export default async function BatchDetailsPage({ params }: PageProps) {
  const { id } = await params;

  let batch: Batch | null;
  try {
    batch = await getBatchById(id);
  } catch {
    return <LoadError id={id} />;
  }

  if (!batch) {
    notFound();
  }

  const isSoldOut = batch.availableKg <= 0;
  const availablePercent =
    batch.totalKg > 0
      ? Math.max(0, Math.min(100, Math.round((batch.availableKg / batch.totalKg) * 100)))
      : 0;
  const harvestDate = new Date(batch.harvestDate);
  const harvestPassed = !Number.isNaN(harvestDate.getTime()) && isDateInPast(harvestDate);
  const isOpen = batch.status === "open";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/batches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> Back to Harvest Batches
      </Link>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-5">
        <div className="space-y-8 lg:col-span-3">
          <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-muted">
            {batch.image ? (
              <Image
                src={batch.image}
                alt={batch.title}
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="grid h-full place-items-center text-muted-foreground">
                <Sprout className="size-14" aria-hidden />
              </div>
            )}
            <div className="absolute top-3 left-3 flex flex-wrap gap-2">
              <StatusBadge status={isSoldOut ? "soldout" : batch.status} />
              {batch.category ? (
                <span className="inline-flex items-center rounded-full bg-card/90 px-2.5 py-1 text-xs font-semibold text-card-foreground">
                  {batch.category}
                </span>
              ) : null}
            </div>
          </div>

          <section aria-labelledby="about-batch-heading">
            <h2 id="about-batch-heading" className="text-xl font-semibold text-foreground">
              About this harvest
            </h2>
            {batch.description ? (
              <p className="mt-3 leading-relaxed whitespace-pre-line text-muted-foreground">
                {batch.description}
              </p>
            ) : (
              <p className="mt-3 text-muted-foreground italic">
                No description has been provided for this harvest yet.
              </p>
            )}
          </section>

          <section
            aria-labelledby="operator-heading"
            className="rounded-lg border border-border bg-card p-5 sm:p-6"
          >
            <h2 id="operator-heading" className="text-xl font-semibold text-foreground">
              {batch.farmName || batch.operatorName || "Farmer Group"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Operator summary</p>
            <dl className="mt-4 space-y-3">
              {batch.farmName ? (
                <DetailRow icon={<Tractor className="size-4" aria-hidden />} label="Farm / Group">
                  {batch.farmName}
                </DetailRow>
              ) : null}
              {batch.operatorName ? (
                <DetailRow icon={<UserRound className="size-4" aria-hidden />} label="Operator">
                  {batch.operatorName}
                </DetailRow>
              ) : null}
              {batch.district ? (
                <DetailRow icon={<MapPin className="size-4" aria-hidden />} label="District">
                  {batch.district}
                </DetailRow>
              ) : null}
            </dl>
          </section>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-lg border border-border bg-card p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">
              {batch.cropName}
            </p>
            <h1 className="mt-1 text-2xl leading-tight font-bold text-foreground sm:text-3xl">
              {batch.title}
            </h1>

            <div className="mt-5 border-t border-border pt-5">
              <p className="text-sm text-muted-foreground">Price per kg</p>
              <p className="mt-0.5 text-3xl font-bold text-foreground">
                {formatBDT(batch.pricePerKg)}
                <span className="text-base font-medium text-muted-foreground"> /kg</span>
              </p>
            </div>

            <div className="mt-5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium text-foreground">Available kg</p>
                <p className="text-sm text-muted-foreground">
                  {batch.availableKg} of {batch.totalKg} kg
                </p>
              </div>
              <div
                role="progressbar"
                aria-valuenow={availablePercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${batch.availableKg} of ${batch.totalKg} kg available`}
                className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={cn("h-full rounded-full", isSoldOut ? "bg-destructive" : "bg-primary")}
                  style={{ width: `${availablePercent}%` }}
                />
              </div>
              {isSoldOut ? (
                <p className="mt-2 text-sm font-medium text-destructive">
                  This batch is sold out.
                </p>
              ) : null}
            </div>

            <dl className="mt-6 space-y-3 border-t border-border pt-5">
              <DetailRow icon={<Tag className="size-4" aria-hidden />} label="Crop">
                {batch.cropName}
                {batch.category ? (
                  <span className="text-muted-foreground"> · {batch.category}</span>
                ) : null}
              </DetailRow>
              <DetailRow icon={<MapPin className="size-4" aria-hidden />} label="District">
                {batch.district}
              </DetailRow>
              <DetailRow icon={<CalendarDays className="size-4" aria-hidden />} label="Harvest Date">
                <span>
                  {formatDate(batch.harvestDate)}
                  {harvestPassed && isOpen && !isSoldOut ? (
                    <span className="block text-xs font-medium text-destructive">
                      Harvest date has passed
                    </span>
                  ) : null}
                </span>
              </DetailRow>
              <DetailRow icon={<Scale className="size-4" aria-hidden />} label="Minimum Order">
                {batch.minOrderKg ? `${batch.minOrderKg} kg` : "—"}
              </DetailRow>
              <DetailRow icon={<Truck className="size-4" aria-hidden />} label="Delivery Charge">
                {batch.deliveryCharge ? formatBDT(batch.deliveryCharge) : "—"}
              </DetailRow>
            </dl>

            {!isOpen && !isSoldOut ? (
              <p className="mt-5 rounded-lg bg-(--status-neutral-bg) p-3 text-sm text-(--status-neutral-fg)">
                This batch is currently <strong>{batch.status}</strong>, so it can&apos;t be
                ordered right now.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
