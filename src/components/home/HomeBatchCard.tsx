import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, Scale, Sprout, Truck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Batch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Home-only batch card (Open Harvest Batches section).
 * Unhovered: image, district badge, and title + farm name at the card's end.
 * Hover/focus (CSS): a details panel slides up over the image.
 */
export default function HomeBatchCard({ batch }: { batch: Batch }) {
  const isSoldOut = batch.availableKg <= 0;
  const farmLabel = batch.farmName || batch.operatorName;

  return (
    <article className="group relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-border bg-muted shadow-sm transition-shadow hover:shadow-md focus-within:shadow-md">
      {batch.image ? (
        <Image
          src={batch.image}
          alt={batch.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-muted-foreground">
          <Sprout className="size-12" aria-hidden />
        </div>
      )}

      <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-xs font-medium text-card-foreground">
        <MapPin className="size-3.5" aria-hidden />
        {batch.district}
      </span>

      {isSoldOut ? (
        <span className="absolute top-3 left-3 z-10 rounded-full bg-(--status-danger-bg) px-2.5 py-1 text-xs font-semibold text-(--status-danger-fg)">
          Sold Out
        </span>
      ) : null}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/75 via-foreground/35 to-transparent p-4 pt-14">
        <h3 className="line-clamp-2 text-lg leading-snug font-semibold text-primary-foreground">
          {batch.title}
        </h3>
        {farmLabel ? (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-primary-foreground/85">
            <Sprout className="size-4 shrink-0" aria-hidden />
            {farmLabel}
          </p>
        ) : null}
      </div>

      <div className="absolute inset-0 z-20 flex translate-y-full flex-col overflow-y-auto bg-card/95 p-4 transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0">
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">
          {batch.cropName}
          {batch.category ? (
            <span className="font-medium text-muted-foreground normal-case">
              {" "}
              · {batch.category}
            </span>
          ) : null}
        </p>

        {batch.description ? (
          <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{batch.description}</p>
        ) : null}

        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-4 shrink-0" aria-hidden />
            <span className="font-medium text-foreground">{batch.district}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" aria-hidden />
            Harvest: <span className="font-medium text-foreground">{formatDate(batch.harvestDate)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Scale className="size-4 shrink-0" aria-hidden />
            <span className="font-medium text-foreground">{batch.availableKg} kg</span> available
            {batch.minOrderKg ? (
              <span>· Min order {batch.minOrderKg} kg</span>
            ) : null}
          </div>
          {batch.deliveryCharge ? (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Truck className="size-4 shrink-0" aria-hidden />
              Delivery <span className="font-medium text-foreground">{formatBDT(batch.deliveryCharge)}</span>
            </div>
          ) : null}
        </dl>

        <div className="mt-auto pt-4">
          <p className="text-xl font-bold text-foreground">
            {formatBDT(batch.pricePerKg)}
            <span className="text-sm font-medium text-muted-foreground"> /kg</span>
          </p>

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
