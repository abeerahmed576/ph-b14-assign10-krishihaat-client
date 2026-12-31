"use client";

import { motion } from "framer-motion";
import { MapPin, Star } from "lucide-react";
import { getInitials } from "@/lib/auth-utils";

const TESTIMONIALS = [
  {
    name: "Farhana Ahmed",
    district: "Dhaka",
    crop: "Himsagar Mango, Rajshahi",
    quote:
      "The mangoes arrived tasting like they were picked that morning — because they basically were. I ordered 20 kg and every single one was sweet and fragrant.",
  },
  {
    name: "Tanvir Hasan",
    district: "Chattogram",
    crop: "Sundarbans Honey",
    quote:
      "I've bought honey from middlemen for years and always wondered if it was pure. Buying straight from the farmer group changed that — the flavour is unreal.",
  },
  {
    name: "Nusrat Jahan",
    district: "Khulna",
    crop: "Chinigura Rice",
    quote:
      "Pre-ordering meant the rice was milled fresh for my family. I could track it from dispatch to delivery, and the price was fairer than my local shop.",
  },
  {
    name: "Ariful Islam",
    district: "Sylhet",
    crop: "Bombai Lychee",
    quote:
      "Lychees don't survive long trips, so I never expected to get them this fresh in Sylhet. They were dispatched right after harvest and still juicy on arrival.",
  },
  {
    name: "Sharmin Akter",
    district: "Rajshahi",
    crop: "Himsagar Mango",
    quote:
      "I love knowing exactly which farm my fruit comes from. Knowing the growers get a fairer price too makes the pre-order feel like a win for everyone.",
  },
  {
    name: "Mehedi Hasan",
    district: "Barishal",
    crop: "Winter Vegetables",
    quote:
      "Ordered 10 kg of tomatoes for the week — payment was quick and secure, and the vegetables arrived the way vegetables should: fresh, not days old.",
  },
] as const;

export default function TestimonialsSection() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="mx-auto max-w-2xl text-center"
      >
        <h2 id="testimonials-heading" className="text-3xl font-bold tracking-tight text-foreground">
          What Buyers Say
        </h2>
        <p className="mt-2 text-muted-foreground">
          Thousands of families across Bangladesh are already eating fresher — straight from the
          farmers who grow their food.
        </p>
      </motion.div>

      <div className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4">
        {TESTIMONIALS.map((testimonial) => (
          <figure
            key={testimonial.name}
            className="flex w-[85%] shrink-0 snap-start flex-col rounded-lg border border-border bg-card p-6 shadow-sm sm:w-[420px]"
          >
            <div className="flex items-center gap-1" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="size-4 fill-primary text-primary"
                  aria-hidden
                />
              ))}
            </div>
            <blockquote className="mt-4 flex-1 leading-relaxed text-foreground/80">
              “{testimonial.quote}”
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {getInitials(testimonial.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">{testimonial.name}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" aria-hidden />
                  {testimonial.district} · {testimonial.crop}
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
