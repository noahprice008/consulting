import { describe, it, expect } from 'vitest';
import type { Money } from './pricing';
import { appPlans, socialPlans, packages, extras, calculateEstimate } from './pricing';

describe('fixed product pricing', () => {
  it.each([
    ['apps', appPlans, [[99,79],[149,109],[299,219]]],
    ['social', socialPlans, [[99,79],[199,149],[299,219]]],
    ['websites', packages, [[149,109],[299,219],[399,299]]],
  ] as const)('%s monthly prices', (_, plans, expected) => {
    expect(plans.map(p => [p.monthly.usd, p.monthly.gbp])).toEqual(expected);
  });
  it('retains plan IDs', () => {
    expect([...appPlans,...socialPlans,...packages].map(p=>p.id)).toEqual(['app-simple','app-standard','app-complete','social-basic','social-plus','social-full','launch','grow','scale']);
  });
  it.each([
    ['apps', 3, appPlans.map(p=>[p.build,p.monthly])],
    ['social', 2, socialPlans.map(p=>[p.build,p.monthly])],
    ['websites', 3, packages.map(p=>[p.setup,p.monthly])],
  ] as const)('%s build fee is %i x monthly, rounded up to a price ending in 9, in both currencies', (_, times, pairs) => {
    for (const [build, monthly] of pairs as unknown as [Money, Money][]) {
      for (const c of ['usd','gbp'] as const) {
        const raw = monthly[c] * times;
        expect(build[c]).toBeGreaterThanOrEqual(raw);
        expect(build[c] - raw).toBeLessThan(10);
        expect(build[c] % 10).toBe(9);
      }
    }
  });
  it('lists the agreed build fees', () => {
    expect(appPlans.map(p=>p.build)).toEqual([{usd:299,gbp:239},{usd:449,gbp:329},{usd:899,gbp:659}]);
    expect(socialPlans.map(p=>p.build)).toEqual([{usd:199,gbp:159},{usd:399,gbp:299},{usd:599,gbp:439}]);
    expect(packages.map(p=>p.setup)).toEqual([{usd:449,gbp:329},{usd:899,gbp:659},{usd:1199,gbp:899}]);
  });
  it('charges a single product its build fee, which includes month one', () => {
    expect(calculateEstimate({socialPlanId:'social-basic'}).payNow).toEqual({usd:199,gbp:159});
    expect(calculateEstimate({appPlanId:'app-standard'}).payNow).toEqual({usd:449,gbp:329});
  });
  it('has fixed extras', () => {
    expect(extras.audit.price).toEqual({usd:490,gbp:370});
    expect(extras.storePublishing.price).toEqual({usd:390,gbp:290});
  });
  it('states the consultation fee comes off the build fee', () => {
    expect(extras.audit.note).toMatch(/Deducted from your build fee/);
  });
  it('discounts any two products by 20 percent, rounded up, on build fee and monthly', () => {
    // app-simple 99 + website launch 149 = 248 -> 198.4 -> 199; builds 299 + 449 = 748 -> 598.4 -> 599
    const a = calculateEstimate({appPlanId:'app-simple',websitePlanId:'launch'});
    expect(a.monthly).toEqual({usd:199,gbp:151});
    expect(a.payNow).toEqual({usd:599,gbp:455});
    // social-basic 99 + website grow 299 = 398 -> 318.4 -> 319; builds 199 + 899 = 1098 -> 878.4 -> 879
    const b = calculateEstimate({socialPlanId:'social-basic',websitePlanId:'grow'});
    expect(b.monthly).toEqual({usd:319,gbp:239});
    expect(b.payNow).toEqual({usd:879,gbp:655});
    expect(b.hasBundle).toBe(true);
  });
  it('gives no discount for a single product', () => {
    const e = calculateEstimate({appPlanId:'app-simple'});
    expect(e.monthlySaving).toEqual({usd:0,gbp:0});
    expect(e.buildSaving).toEqual({usd:0,gbp:0});
  });
  it('takes 20 percent off monthly and build for two or more products, rounded up', () => {
    const solo = calculateEstimate({appPlanId:'app-simple'});
    const both = calculateEstimate({appPlanId:'app-simple',socialPlanId:'social-basic'});
    expect(both.hasBundle).toBe(true);
    expect(solo.hasBundle).toBe(false);
    expect(both.monthly.usd).toBe(Math.ceil(both.monthlyBeforeDiscount.usd * 0.8 - 1e-9));
    expect(both.monthlySaving.usd).toBeGreaterThan(0);
    expect(solo.monthlySaving.usd).toBe(0);
  });
});
