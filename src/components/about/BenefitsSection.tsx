import { Check, ShoppingBasket, Tractor } from "lucide-react";

const FARMER_BENEFITS = [
  {
    title: "Know the demand before harvest",
    description:
      "Pre-orders tell the farmer exactly how many kilograms to pick, pack and prepare — no guesswork, less waste.",
  },
  {
    title: "Get paid before harvest",
    description:
      "Buyers pay online when they pre-order, giving farmers income up front to fund the harvest instead of selling cheap under pressure.",
  },
  {
    title: "Keep a fairer share",
    description:
      "With fewer middlemen in between, more of the buyer's taka reaches the people who actually grew the food.",
  },
] as const;

const BUYER_BENEFITS = [
  {
    title: "Fresher produce",
    description:
      "Your share is picked after you order it and dispatched straight from the farm — not days old from a warehouse.",
  },
  {
    title: "A fairer price",
    description:
      "Paying closer to the source price means families often pay less than they would through the long middleman chain.",
  },
  {
    title: "Know your food's story",
    description:
      "Every batch shows its farm, district and expected harvest date, so you know exactly where your food comes from.",
  },
] as const;

function BenefitCard({
  icon,
  title,
  benefits,
}: {
  icon: React.ReactNode;
  title: string;
  benefits: readonly { title: string; description: string }[];
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-sm sm:p-7">
      <div className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
          {icon}
        </span>
        <h3 className="text-xl font-semibold text-foreground">{title}</h3>
      </div>
      <ul className="mt-5 space-y-4">
        {benefits.map((benefit) => (
          <li key={benefit.title} className="flex gap-2.5">
            <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <span className="text-sm leading-relaxed text-muted-foreground">
              <strong className="font-semibold text-foreground">{benefit.title}.</strong>{" "}
              {benefit.description}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function BenefitsSection() {
  return (
    <section aria-labelledby="solution-heading" className="bg-secondary/50">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">Our Solution</p>
          <h2
            id="solution-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-foreground"
          >
            Pre-ordering rewires the chain
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            When buyers commit before the harvest, the farmer gains certainty and income, and the
            buyer gains freshness, fairness and traceability — the middlemen in the middle simply
            become unnecessary.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <BenefitCard
            icon={<Tractor className="size-6" aria-hidden />}
            title="For Farmers"
            benefits={FARMER_BENEFITS}
          />
          <BenefitCard
            icon={<ShoppingBasket className="size-6" aria-hidden />}
            title="For Buyers"
            benefits={BUYER_BENEFITS}
          />
        </div>
      </div>
    </section>
  );
}
