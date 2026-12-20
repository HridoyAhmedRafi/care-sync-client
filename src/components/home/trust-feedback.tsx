"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "cn"
import {
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Quote,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { useState } from "react"

const trustMetrics = [
  {
    value: "10,000+",
    label: "Consultations",
    description:
      "Illustrative figure shown for demo purposes — not a verified CareSync statistic.",
  },
  {
    value: "98.4%",
    label: "Satisfaction",
    description:
      "Illustrative figure shown for demo purposes — not a verified CareSync statistic.",
  },
]

const testimonials = [
  {
    quote:
      "Booking felt clear and calm. I could compare verified specialists and choose a time that worked for me without jumping between messages.",
    name: "Demo patient persona",
    role: "Illustrative feedback · Patient experience",
    initials: "DP",
  },
  {
    quote:
      "Having appointment requests, schedules and patient follow-ups in one workspace makes the day feel much more organized.",
    name: "Demo clinic persona",
    role: "Illustrative feedback · Doctor / Clinic experience",
    initials: "DC",
  },
  {
    quote:
      "Transparent consultation fees and admin-reviewed profiles made it easier to understand who I was booking with.",
    name: "Demo patient persona",
    role: "Illustrative feedback · Patient experience",
    initials: "DP",
  },
]

export function TrustFeedback() {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeTestimonial = testimonials[activeIndex]

  const showPrevious = () => {
    setActiveIndex((index) =>
      index === 0 ? testimonials.length - 1 : index - 1
    )
  }

  const showNext = () => {
    setActiveIndex((index) =>
      index === testimonials.length - 1 ? 0 : index + 1
    )
  }

  return (
    <section
      id="trust"
      className="scroll-mt-20 border-t border-border/60 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
            Trust &amp; feedback
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Confidence built on{" "}
            <span className="font-display text-[1.1em] font-normal text-primary italic">
              clarity.
            </span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            A preview of the trust signals CareSync can highlight as the
            platform grows, paired with illustrative patient and provider
            feedback.
          </p>
          <Badge variant="warning" className="mt-4 h-6 gap-1.5 px-3">
            <Sparkles className="size-3.5" />
            Illustrative demo content
          </Badge>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {trustMetrics.map((metric, index) => (
              <Card
                key={metric.label}
                className="relative overflow-hidden rounded-3xl"
              >
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-75",
                    index === 0
                      ? "from-brand-teal to-brand-sky"
                      : "from-brand-coral to-brand-teal"
                  )}
                />
                <CardContent className="flex h-full flex-col justify-between gap-5 p-6">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-soft to-accent text-primary-strong shadow-soft">
                    {index === 0 ? (
                      <HeartHandshake className="size-5" />
                    ) : (
                      <ShieldCheck className="size-5" />
                    )}
                  </span>
                  <div>
                    <p className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-sm font-bold text-primary-strong">
                      {metric.label}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {metric.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div
            className="relative flex flex-col rounded-3xl border border-border/70 bg-gradient-to-br from-card via-card to-primary-soft/35 p-6 shadow-soft sm:p-8"
            role="region"
            aria-roledescription="carousel"
            aria-label="Illustrative patient and provider feedback"
          >
            <div className="flex items-center justify-between gap-3">
              <Badge variant="outline" className="gap-1.5">
                <Quote className="size-3.5" />
                Demo testimonial
              </Badge>
              <span className="text-xs font-semibold text-muted-foreground">
                {activeIndex + 1} / {testimonials.length}
              </span>
            </div>

            <div
              key={activeIndex}
              className="animate-fade-in mt-6 flex-1"
              aria-live="polite"
            >
              <Quote
                aria-hidden="true"
                className="size-8 text-primary/25"
              />
              <blockquote className="mt-4 text-lg leading-relaxed font-medium text-foreground sm:text-xl">
                “{activeTestimonial.quote}”
              </blockquote>
              <div className="mt-6 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-teal to-primary-strong text-sm font-bold text-white dark:text-brand-deep"
                >
                  {activeTestimonial.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">
                    {activeTestimonial.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {activeTestimonial.role}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4 border-t border-border/60 pt-5">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Illustrative feedback only — not a real patient story or
                medical claim.
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Show previous testimonial"
                  className="inline-flex size-9 items-center justify-center rounded-xl border border-border/70 bg-card text-foreground shadow-2xs transition-colors outline-none hover:border-primary/35 hover:bg-primary-soft hover:text-primary-strong focus-visible:ring-4 focus-visible:ring-primary/20"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Show next testimonial"
                  className="inline-flex size-9 items-center justify-center rounded-xl border border-border/70 bg-card text-foreground shadow-2xs transition-colors outline-none hover:border-primary/35 hover:bg-primary-soft hover:text-primary-strong focus-visible:ring-4 focus-visible:ring-primary/20"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5">
              {testimonials.map((testimonial, index) => (
                <button
                  key={`${testimonial.name}-${index}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show testimonial ${index + 1} of ${testimonials.length}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-200 outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
                    index === activeIndex
                      ? "w-6 bg-primary"
                      : "w-1.5 bg-border hover:bg-primary/40"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
