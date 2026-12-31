"use client";

import { motion, type Variants } from "framer-motion";
import { CreditCard, Scale, Sprout, Truck } from "lucide-react";

const STEPS = [
  {
    icon: Sprout,
    title: "Choose a Harvest",
    description:
      "Browse upcoming harvest batches from verified farmer groups and pick the crop, district and harvest date that suits you.",
  },
  {
    icon: Scale,
    title: "Pre-order in kg",
    description:
      "Order the exact number of kilograms you want — from the minimum order up to what's available — before anything is picked.",
  },
  {
    icon: CreditCard,
    title: "Pay Securely",
    description:
      "Pay the full amount online with Stripe. Your order is only confirmed once the payment is validated.",
  },
  {
    icon: Truck,
    title: "Get It Delivered After Harvest",
    description:
      "The farmer harvests, dispatches and delivers your share — track every status change from your dashboard.",
  },
] as const;

const gridVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export default function HowItWorksSection() {
  return (
    <section aria-labelledby="how-it-works-heading" className="bg-secondary/50">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2
            id="how-it-works-heading"
            className="text-3xl font-bold tracking-tight text-foreground"
          >
            How KrishiHaat Works
          </h2>
          <p className="mt-2 text-muted-foreground">
            From the farmer&apos;s field to your table in four simple steps.
          </p>
        </motion.div>

        <motion.ol
          variants={gridVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.li
                key={step.title}
                variants={cardVariants}
                className="relative rounded-lg border border-border bg-card p-6 shadow-sm"
              >
                <span className="absolute top-4 right-4 grid size-7 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {index + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.li>
            );
          })}
        </motion.ol>
      </div>
    </section>
  );
}
