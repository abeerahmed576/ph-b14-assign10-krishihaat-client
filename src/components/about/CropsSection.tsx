import {
  Apple,
  Carrot,
  Fish,
  Flame,
  Milk,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { CROP_CATEGORIES } from "@/lib/constants";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Fruit: Apple,
  Vegetable: Carrot,
  "Rice & Grain": Wheat,
  Fish: Fish,
  "Honey & Dairy": Milk,
  Spice: Flame,
};

const CATEGORY_EXAMPLES: Record<string, string> = {
  Fruit:
    "Himsagar mangoes from Rajshahi, Bombai lychees and other orchard fruit, ordered before the picking season peaks.",
  Vegetable:
    "Seasonal vegetables harvested close to order from local farmer groups — crisp, current, and close to home.",
  "Rice & Grain":
    "Aromatic Chinigura rice and other grains from northern Bangladesh, milled and packed near where they grow.",
  Fish:
    "River fish from Bangladesh's great rivers, pre-ordered before the boats come in.",
  "Honey & Dairy":
    "Sundarbans honey and fresh dairy produce from trusted keepers and farms.",
  Spice:
    "Aromatic spices dried and packed near where they are grown, full of the flavour middlemen warehouses lose.",
};

export default function CropsSection() {
  return (
    <section
      aria-labelledby="crops-heading"
      className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">Our Produce</p>
        <h2
          id="crops-heading"
          className="mt-2 text-3xl font-bold tracking-tight text-foreground"
        >
          From Bangladesh&apos;s Heartland
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Bangladesh grows some of the world&apos;s most loved produce. KrishiHaat&apos;s farmer
          groups bring six categories of it straight to your door — traceable to the farm, the
          district and the harvest date.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CROP_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category] ?? Apple;
          return (
            <div
              key={category}
              className="rounded-lg border border-border bg-card p-6 shadow-sm"
            >
              <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{category}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {CATEGORY_EXAMPLES[category]}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
