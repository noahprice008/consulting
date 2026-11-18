import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocalizedPrice } from "@/hooks/use-currency";
import {
  appPlans,
  socialPlans,
  packages,
  calculateEstimate,
  BUNDLE_DISCOUNT,
  ROI_DEFAULT_RATE,
  type AppPlanId,
  type SocialPlanId,
  type PackageId,
  type Money,
} from "@/lib/pricing";

const WEEKS_PER_MONTH = 4.3;
const DEFAULT_RATE_USD = ROI_DEFAULT_RATE.usd;

export function RoiCalculator() {
  const { price, convert, toUsd, symbol, money: fmt, isUK } = useLocalizedPrice();
  // All maths stays in USD; conversion happens at display time only.
  const money = (usdValue: number) => price(usdValue);

  const [hours, setHours] = useState(8);
  const [rate, setRate] = useState(DEFAULT_RATE_USD);
  const [appId, setAppId] = useState<AppPlanId | undefined>("app-standard");
  const [socialId, setSocialId] = useState<SocialPlanId | undefined>(undefined);
  const [webId, setWebId] = useState<PackageId | undefined>(undefined);

  const app = appPlans.find((p) => p.id === appId);
  const social = socialPlans.find((p) => p.id === socialId);
  const web = packages.find((p) => p.id === webId);
  const chosen = [app, social, web].filter((p) => p !== undefined);
  const hasChoice = chosen.length > 0;
  const planName = chosen.map((p) => p.name).join(" + ");

  // Same estimate logic as the intake: bundle discount applies to 2+ products.
  const estimate = calculateEstimate({
    ...(appId ? { appPlanId: appId } : {}),
    ...(socialId ? { socialPlanId: socialId } : {}),
    ...(webId ? { websitePlanId: webId } : {}),
    isFounding: false,
  });
  const oneOff: Money = [app?.build, web?.setup].reduce<Money>(
    (sum, m) => (m ? { usd: sum.usd + m.usd, gbp: sum.gbp + m.gbp } : sum),
    { usd: 0, gbp: 0 },
  );
  // Plan prices are explicit per currency; normalise to USD for the maths.
  const monthlyUsd = isUK ? toUsd(estimate.monthly.gbp) : estimate.monthly.usd;
  const setupUsd = isUK ? toUsd(oneOff.gbp) : oneOff.usd;

  const reclaimed = hours * WEEKS_PER_MONTH;
  const value = reclaimed * rate;
  const net = value - monthlyUsd;
  const payback = net > 0 ? (setupUsd > 0 ? Math.max(1, Math.ceil(setupUsd / net)) : 0) : null;
  const barWidth = value > 0 ? Math.min(100, Math.max(8, (monthlyUsd / value) * 100)) : 100;
  const displayedRate = Math.round(convert(rate));
  const workdays = Math.round(reclaimed / 8);

  return (
    <section id="roi-calculator" className="border-t border-cloud/10 bg-navy py-20 text-cloud md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="eyebrow text-electric">What is admin costing you?</p>
        <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">Work out what your time is really worth.</h2>
        <p className="mt-6 max-w-3xl text-lg text-cloud/65">Move the slider, pick what you need, and see how much time and money you could get back each month — and how quickly the setup pays for itself.</p>

        <div className="mt-14 grid gap-8 lg:grid-cols-2 lg:items-start">
          <div className="rounded-2xl border border-cloud/12 bg-cloud/5 p-7 md:p-10">
            <label htmlFor="roi-hours" className="block text-sm font-bold text-cloud/80">
              How many hours a week go on bookings, quotes, invoices, chasing people and social media posts?
            </label>
            <p className="mt-4 text-5xl font-extrabold text-electric">{hours}<span className="ml-2 text-lg font-bold text-cloud/60">hrs/week</span></p>
            <Slider
              id="roi-hours"
              className="mt-6"
              min={0}
              max={30}
              step={1}
              value={[hours]}
              onValueChange={([v]) => setHours(v ?? 0)}
              aria-label="Hours per week spent on admin"
            />
            <div className="mt-2 flex justify-between text-xs font-semibold text-cloud/45"><span>0</span><span>30</span></div>
            <p className="mt-4 text-xs leading-relaxed text-cloud/45">Be honest — count the texts at the dinner table, the quotes on Sunday night, the phone tag and the time spent posting.</p>

            <div className="mt-8 border-t border-cloud/12 pt-6">
              <label htmlFor="roi-rate" className="text-sm font-bold text-cloud/80">What's an hour of your time worth?</label>
              <p className="mt-1 text-xs leading-relaxed text-cloud/45">Set to a basic admin rate of {fmt(ROI_DEFAULT_RATE)}/hr. If you charge customers more than that per hour, use your own rate.</p>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-lg font-extrabold text-cloud/70">{symbol}</span>
                <Input
                  id="roi-rate"
                  type="number"
                  min={0}
                  value={displayedRate}
                  onChange={(e) => setRate(Math.max(0, toUsd(Number(e.target.value) || 0)))}
                  className="h-12 w-28 border-cloud/20 bg-cloud/5 text-base font-bold text-cloud focus-visible:border-electric"
                />
                <span className="text-sm font-semibold text-cloud/60">/hour</span>
              </div>
            </div>

            <div className="mt-8 border-t border-cloud/12 pt-6" role="group" aria-labelledby="roi-plan-label">
              <p id="roi-plan-label" className="text-sm font-bold text-cloud/80">What would you like?</p>
              <p className="mt-1 text-xs leading-relaxed text-cloud/45">Pick one, or mix them. Take two or more and we take {Math.round(BUNDLE_DISCOUNT * 100)}% off your monthly price.</p>
              <div className="mt-4 space-y-3">
                <TierRow<AppPlanId> label="App" plans={appPlans} value={appId} onChange={setAppId} fmt={fmt} />
                <TierRow<SocialPlanId> label="Social media" plans={socialPlans} value={socialId} onChange={setSocialId} fmt={fmt} />
                <TierRow<PackageId> label="Website" plans={packages} value={webId} onChange={setWebId} fmt={fmt} />
              </div>
              <p className="mt-3 text-xs text-cloud/45">
                {hasChoice
                  ? setupUsd > 0
                    ? `One-off build fee ${fmt(oneOff)}, first month included.`
                    : "No build fee for social media."
                  : "Pick at least one to see your numbers."}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-electric/40 bg-cloud/5 p-7 md:p-10">
            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-cloud/50">Hours back</p>
                <p className="mt-2 text-3xl font-extrabold transition-all duration-300">{Math.round(reclaimed)}<span className="text-sm font-bold text-cloud/60">/mo</span></p>
                <p className="mt-2 text-[11px] leading-relaxed text-cloud/45">{workdays > 0 ? `About ${workdays} working day${workdays === 1 ? "" : "s"} a month.` : "Move the slider to see."}</p>
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-cloud/50">Value of that time</p>
                <p className="mt-2 text-3xl font-extrabold text-electric transition-all duration-300">{money(value)}<span className="text-sm font-bold text-cloud/60">/mo</span></p>
                <p className="mt-2 text-[11px] leading-relaxed text-cloud/45">Time you can spend on paid work — or at home.</p>
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-cloud/50">After your plan</p>
                <p className="mt-2 text-3xl font-extrabold transition-all duration-300">{net >= 0 ? money(net) : `-${money(Math.abs(net))}`}<span className="text-sm font-bold text-cloud/60">/mo</span></p>
                <p className="mt-2 text-[11px] leading-relaxed text-cloud/45">Value minus your monthly price{estimate.hasBundle ? `, with ${Math.round(BUNDLE_DISCOUNT * 100)}% off for taking ${chosen.length}` : ""}.</p>
              </div>
            </div>
            <p className="mt-6 text-lg font-extrabold">
              {!hasChoice ? (
                <>Pick an app, social media or a website to see when it pays for itself.</>
              ) : payback === 0 ? (
                <>No build fee, so you are <span className="text-electric">ahead from month one</span>.</>
              ) : payback ? (
                <>Your build fee pays for itself in about <span className="text-electric">{payback} month{payback === 1 ? "" : "s"}</span>.</>
              ) : (
                <>At these numbers, start smaller — a Rise plan may be the better fit.</>
              )}
            </p>

            <div className="mt-8 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-cloud/50">{hasChoice ? `${planName}: ${fmt(estimate.monthly)}/month` : "Nothing picked yet"}</p>
                <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-cloud/10">
                  <div className="h-full rounded-full bg-cloud/35 transition-all duration-300" style={{ width: `${barWidth}%` }} />
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-electric">{money(value)}/month of your time back</p>
                <div className="mt-2 h-5 w-full overflow-hidden rounded-full bg-cloud/10">
                  <div className="h-full w-full rounded-full bg-electric transition-all duration-300" />
                </div>
              </div>
            </div>

            <Button asChild size="lg" className="mt-8 w-full sm:w-auto"><a href="#consultation">Start my free preview</a></Button>
            <p className="mt-5 text-xs leading-relaxed text-cloud/45">
              An estimate based on your numbers, not a promise. Your exact price is confirmed in writing on your video call. Prices exclude any applicable taxes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

type TierPlan = { id: string; name: string; monthly: Money };

function TierRow<T extends string>({
  label,
  plans,
  value,
  onChange,
  fmt,
}: {
  label: string;
  plans: TierPlan[];
  value: T | undefined;
  onChange: (v: T | undefined) => void;
  fmt: (m: Money) => string;
}) {
  const btn = (active: boolean) =>
    `rounded-lg border px-2 py-2 text-center transition-all duration-200 ${active ? "border-electric bg-electric/15" : "border-cloud/15 bg-cloud/[0.03] hover:border-electric/50"}`;
  return (
    <div className="grid gap-1.5 sm:grid-cols-[6.5rem_1fr] sm:items-center sm:gap-2">
      <span className="text-xs font-bold text-cloud/70">{label}</span>
      <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label={label}>
        <button type="button" role="radio" aria-checked={value === undefined} onClick={() => onChange(undefined)} className={btn(value === undefined)}>
          <span className="block text-xs font-bold text-cloud/60">None</span>
        </button>
        {plans.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={value === p.id} aria-label={`${p.name}, ${fmt(p.monthly)} a month`} onClick={() => onChange(p.id as T)} className={btn(value === p.id)}>
            <span className="block text-xs font-extrabold">{p.name.split(" ")[0]}</span>
            <span className="block text-[10px] text-cloud/60">{fmt(p.monthly)}/mo</span>
          </button>
        ))}
      </div>
    </div>
  );
}
