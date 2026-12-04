import { Calculator, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Slim home-page band that sends visitors to the full savings calculator on /pricing. */
export function CalculatorTeaser() {
  return (
    <section aria-labelledby="calc-teaser-title" className="bg-background pb-16 text-foreground md:pb-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col gap-6 rounded-2xl border border-primary/30 bg-primary/[0.06] p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="flex items-start gap-4">
            <span className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 text-primary">
              <Calculator className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <h2 id="calc-teaser-title" className="text-xl font-extrabold leading-snug md:text-2xl">
                Spending hours a week on admin and posts?
              </h2>
              <p className="mt-1 text-sm text-muted-foreground md:text-base">See what it's really costing you. It takes about 30 seconds.</p>
            </div>
          </div>
          <Button asChild size="lg" className="w-full md:w-auto">
            <a href="/pricing#roi-calculator">
              Work out your savings <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
