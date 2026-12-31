import Link from "next/link";
import { ArrowRight, Tractor } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AboutCtaSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
      <div className="rounded-lg bg-primary px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12">
        <h2 className="text-2xl font-bold tracking-tight text-primary-foreground sm:text-3xl">
          Be part of a shorter, fairer food chain
        </h2>
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-primary-foreground/85">
          Buyers: pre-order this season&apos;s harvest before it&apos;s picked. Farmer groups:
          list your upcoming harvest and get paid before it leaves your field.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Link
            href="/batches"
            className={cn(
              buttonVariants({ variant: "secondary" }),
              "h-12 rounded-full px-7 text-base",
            )}
          >
            Browse Harvests
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            href="/register"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-12 rounded-full border-primary-foreground/40 bg-transparent px-7 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground",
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
