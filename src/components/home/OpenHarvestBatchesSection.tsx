"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, Sprout } from "lucide-react";
import HomeBatchCard from "@/components/home/HomeBatchCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatches, type Batch } from "@/lib/api";
import { cn } from "@/lib/utils";

const gridVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export default function OpenHarvestBatchesSection() {
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getBatches({ limit: 6, availableOnly: true }, controller.signal)
      .then((data) => {
        setBatches(data.batches);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load harvest batches. Please try again.",
        );
      });
    return () => controller.abort();
  }, [retryCount]);

  return (
    <section
      aria-labelledby="open-harvests-heading"
      className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h2
            id="open-harvests-heading"
            className="text-3xl font-bold tracking-tight text-foreground"
          >
            Open Harvest Batches
          </h2>
          <p className="mt-2 max-w-xl text-muted-foreground">
            The latest upcoming harvests from verified farmer groups — pre-order your share before
            they&apos;re picked.
          </p>
        </div>
        <Link
          href="/batches"
          className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-full px-5")}
        >
          View All Batches
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </motion.div>

      {!batches && !errorMessage ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading harvest batches">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[4/5] w-full rounded-lg" />
          ))}
        </div>
      ) : errorMessage ? (
        <div className="mt-8 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">Couldn&apos;t load harvest batches</h3>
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
      ) : batches && batches.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
            <Sprout className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">No open harvests right now</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            New batches are posted by verified farmer groups throughout the season. Check back
            soon.
          </p>
          <Link
            href="/batches"
            className={cn(buttonVariants(), "mt-5 h-10 rounded-full px-5")}
          >
            Browse All Batches
          </Link>
        </div>
      ) : batches ? (
        <motion.div
          variants={gridVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {batches.map((batch) => (
            <motion.div key={batch._id} variants={cardVariants} className="h-full">
              <HomeBatchCard batch={batch} />
            </motion.div>
          ))}
        </motion.div>
      ) : null}
    </section>
  );
}
