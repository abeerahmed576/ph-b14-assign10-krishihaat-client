import { BadgeCheck, HandCoins, HeartHandshake, Leaf } from "lucide-react";

const VALUES = [
  {
    icon: HandCoins,
    title: "Fairer Prices",
    description:
      "Farmers earn more and families pay less when the long chain of middlemen is shortened.",
  },
  {
    icon: Leaf,
    title: "Fresher by Default",
    description:
      "Harvests are picked to order — produce reaches your home days fresher than the usual route.",
  },
  {
    icon: BadgeCheck,
    title: "Full Traceability",
    description:
      "Every batch names its farm, district and harvest date, from verified farmer groups only.",
  },
  {
    icon: HeartHandshake,
    title: "Farmers First",
    description:
      "Pre-payment before harvest gives growers certainty and support — not just a marketplace.",
  },
] as const;

export default function ValuesSection() {
  return (
    <section
      aria-labelledby="values-heading"
      className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">Our Values</p>
        <h2
          id="values-heading"
          className="mt-2 text-3xl font-bold tracking-tight text-foreground"
        >
          What We Stand For
        </h2>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map((value) => {
          const Icon = value.icon;
          return (
            <div
              key={value.title}
              className="rounded-lg border border-border bg-card p-6 shadow-sm"
            >
              <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{value.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {value.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
