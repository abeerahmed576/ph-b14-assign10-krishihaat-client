import Link from "next/link";
import { ArrowRight, BadgeCheck, Leaf, ShieldCheck, Sprout, Tractor } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TRUST_POINTS = [
  { icon: BadgeCheck, label: "Verified farmer groups" },
  { icon: ShieldCheck, label: "Secure Stripe payments" },
  { icon: Leaf, label: "Harvested to order" },
] as const;

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 -right-24 size-80 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full bg-accent/50 blur-3xl"
      />
      <Sprout
        aria-hidden
        className="pointer-events-none absolute top-16 left-[6%] hidden size-16 -rotate-12 text-primary/10 lg:block"
      />
      <Leaf
        aria-hidden
        className="pointer-events-none absolute right-[8%] bottom-16 hidden size-20 rotate-12 text-primary/10 lg:block"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm">
            <Sprout className="size-3.5" aria-hidden />
            Farm-to-Home Harvest Pre-Order
          </span>

          <h1 className="mt-6 text-4xl leading-[1.1] font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Pre-order This Season&apos;s Harvest,{" "}
            <span className="text-primary">Straight From the Farmer</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Buy upcoming harvests directly from verified farmer groups across Bangladesh — fresher
            food for your home, and a fairer price for the people who grow it.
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

          <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {TRUST_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li key={point.label} className="flex items-center gap-1.5">
                  <Icon className="size-4 text-primary" aria-hidden />
                  {point.label}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
