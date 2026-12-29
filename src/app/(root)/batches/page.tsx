import { Suspense } from "react";
import type { Metadata } from "next";
import BatchesContent, { BatchesContentSkeleton } from "@/components/batches/batches-content";

export const metadata: Metadata = {
  title: "Harvest Batches | KrishiHaat",
  description:
    "Browse and pre-order upcoming harvests directly from verified farmer groups across Bangladesh.",
};

export default function BatchesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Harvest Batches</h1>
        <p className="mt-2 text-muted-foreground">
          Pre-order this season&apos;s upcoming harvests straight from verified farmer groups —
          search, filter and sort to find exactly what you&apos;re looking for.
        </p>
      </div>

      <Suspense fallback={<BatchesContentSkeleton />}>
        <BatchesContent />
      </Suspense>
    </div>
  );
}
