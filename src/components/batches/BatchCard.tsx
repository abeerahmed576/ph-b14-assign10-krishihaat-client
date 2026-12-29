import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, Sprout } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Batch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function BatchCard({ batch }: { batch: Batch }) {
  const isSoldOut = batch.availableKg <= 0;
  const farmLabel = batch.farmName || batch.operatorName;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-4/3 overflow-hidden bg-muted">
        {batch.image ? (
          <Image
            src={batch.image}
            alt={batch.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-muted-foreground">
            <Sprout className="size-10" aria-hidden />
          </div>
        )}

        {batch.category ? (
          <span className="absolute top-3 right-3 rounded-full bg-card/90 px-2.5 py-1 text-xs font-medium text-card-foreground">
            {batch.category}
          </span>
        ) : null}

        {isSoldOut ? (
          <span className="absolute top-3 left-3 rounded-full bg-(--status-danger-bg) px-2.5 py-1 text-xs font-semibold text-(--status-danger-fg)">
            Sold Out
          </span>
        ) : null}

        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 translate-y-full border-t border-border bg-card/95 p-3 transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0"
        >
          {batch.description ? (
            <p className="line-clamp-2 text-xs text-muted-foreground">
              {batch.description}
            </p>
          ) : null}
          <p className="mt-1 text-xs font-medium text-foreground">
            {batch.minOrderKg ? `Min order ${batch.minOrderKg} kg` : null}
            {batch.minOrderKg && batch.deliveryCharge ? " · " : null}
            {batch.deliveryCharge
              ? `Delivery ${formatBDT(batch.deliveryCharge)}`
              : null}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">
          {batch.cropName}
        </p>
        <h3 className="mt-1 line-clamp-2 text-lg leading-snug font-semibold text-foreground">
          {batch.title}
        </h3>

        <div className="mt-2 space-y-1 text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0" aria-hidden /> {batch.district}
          </p>
          <p className="flex items-center gap-1.5">
            <CalendarDays className="size-4 shrink-0" aria-hidden /> Harvest:{" "}
            {formatDate(batch.harvestDate)}
          </p>
          {farmLabel ? (
            <p className="flex items-center gap-1.5">
              <Sprout className="size-4 shrink-0" aria-hidden /> {farmLabel}
            </p>
          ) : null}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-2">
            <p className="text-lg font-bold text-foreground">
              {formatBDT(batch.pricePerKg)}
              <span className="text-sm font-medium text-muted-foreground">
                {" "}
                /kg
              </span>
            </p>
            <p
              className={cn(
                "text-sm font-medium",
                isSoldOut ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {batch.availableKg} kg available
            </p>
          </div>

          {isSoldOut ? (
            <Button disabled className="mt-3 h-10 w-full rounded-full">
              Sold Out
            </Button>
          ) : (
            <Link
              href={`/batches/${batch._id}`}
              className={cn(buttonVariants(), "mt-3 h-10 w-full rounded-full")}
            >
              View Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
