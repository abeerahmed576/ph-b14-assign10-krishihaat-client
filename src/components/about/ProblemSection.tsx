import { ArrowRight, ShoppingBasket, Tractor, Users, Warehouse } from "lucide-react";

const CHAIN = [
  {
    icon: Tractor,
    label: "Farmer",
    caption: "Grows the harvest, earns the least from it",
  },
  {
    icon: Users,
    label: "Middleman",
    caption: "Buys low at the farm gate",
  },
  {
    icon: Users,
    label: "Middleman",
    caption: "Another margin is added",
  },
  {
    icon: Warehouse,
    label: "Wholesaler",
    caption: "Prices rise again in the city",
  },
  {
    icon: ShoppingBasket,
    label: "City Buyer",
    caption: "Pays the most, knows the least",
  },
] as const;

export default function ProblemSection() {
  return (
    <section
      aria-labelledby="problem-heading"
      className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">The Problem</p>
        <h2
          id="problem-heading"
          className="mt-2 text-3xl font-bold tracking-tight text-foreground"
        >
          Too many middlemen between the farm and your home
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          In Bangladesh, mangoes, lychees, aromatic rice, honey and river fish typically pass
          through three to four middlemen before they reach a city buyer. At every step the price
          climbs — but the farmer who grew the produce receives only a small share of it, while the
          buyer pays more for food they can&apos;t trace: no idea where it was grown, when it was
          harvested, or who grew it.
        </p>
      </div>

      <ol className="mt-12 flex flex-col items-center gap-4 md:flex-row md:flex-wrap md:justify-center lg:flex-nowrap">
        {CHAIN.map((step, index) => {
          const Icon = step.icon;
          return (
            <li key={`${step.label}-${index}`} className="flex flex-col items-center gap-4 md:flex-row">
              <div className="w-44 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full border border-border bg-card text-primary shadow-sm">
                  <Icon className="size-6" aria-hidden />
                </span>
                <p className="mt-3 font-semibold text-foreground">{step.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.caption}</p>
              </div>
              {index < CHAIN.length - 1 ? (
                <ArrowRight
                  className="size-5 shrink-0 rotate-90 text-muted-foreground md:rotate-0"
                  aria-hidden
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
