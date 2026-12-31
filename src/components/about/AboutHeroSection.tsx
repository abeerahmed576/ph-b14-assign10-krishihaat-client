import Link from "next/link";
import { ArrowRight, Sprout, Tractor } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AboutHeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 -left-24 size-80 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -bottom-32 size-96 rounded-full bg-accent/50 blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:py-24">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm">
          <Sprout className="size-3.5" aria-hidden />
          About KrishiHaat
        </span>

        <h1 className="mt-6 text-4xl leading-[1.1] font-bold tracking-tight text-foreground sm:text-5xl">
          Shortening the journey from Bangladesh&apos;s farms to your family&apos;s table
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          KrishiHaat is a farm-to-home harvest pre-order platform. Verified farmer groups list an
          upcoming harvest before it is picked, city buyers pre-order the kilograms they want and
          pay online — so produce moves straight from the source to the people who eat it.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Link
            href="/batches"
            className={cn(buttonVariants(), "h-12 rounded-full px-7 text-base")}
          >
            Browse Harvests
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            href="/register"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-12 rounded-full px-7 text-base",
            )}
          >
            <Tractor className="size-4" aria-hidden />
            Sell Your Harvest
          </Link>
        </div>
      </div>
    </section>
  );
}
