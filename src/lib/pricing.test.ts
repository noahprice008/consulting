import { describe, it, expect } from 'vitest';
import type { Money } from './pricing';
import { appPlans, socialPlans, packages, extras, foundingMonthly, calculateEstimate } from './pricing';

describe('fixed product pricing', () => {
  it.each([
    ['apps', appPlans, [[99,79],[149,109],[299,219]]],
    ['social', socialPlans, [[99,79],[199,149],[349,259]]],
    ['websites', packages, [[149,109],[299,219],[499,379]]],
  ] as const)('%s monthly prices', (_, plans, expected) => {
    expect(plans.map(p => [p.monthly.usd, p.monthly.gbp])).toEqual(expected);
  });
  it('retains plan IDs', () => {
    expect([...appPlans,...socialPlans,...packages].map(p=>p.id)).toEqual(['app-simple','app-standard','app-complete','social-basic','social-plus','social-full','launch','grow','scale']);
  });
  it.each([
    ['apps', appPlans.map(p=>[p.build,p.monthly])],
    ['social', socialPlans.map(p=>[p.build,p.monthly])],
    ['websites', packages.map(p=>[p.setup,p.monthly])],
  ] as const)('%s build fee is 3 x monthly, rounded up to a price ending in 9, in both currencies', (_, pairs) => {
    for (const [build, monthly] of pairs as unknown as [Money, Money][]) {
      for (const c of ['usd','gbp'] as const) {
        const raw = monthly[c] * 3;
        expect(build[c]).toBeGreaterThanOrEqual(raw);
        expect(build[c] - raw).toBeLessThan(10);
        expect(build[c] % 10).toBe(9);
      }
    }
  });
  it('lists the agreed build fees', () => {
    expect(appPlans.map(p=>p.build)).toEqual([{usd:299,gbp:239},{usd:449,gbp:329},{usd:899,gbp:659}]);
    expect(socialPlans.map(p=>p.build)).toEqual([{usd:299,gbp:239},{usd:599,gbp:449},{usd:1049,gbp:779}]);
    expect(packages.map(p=>p.setup)).toEqual([{usd:449,gbp:329},{usd:899,gbp:659},{usd:1499,gbp:1139}]);
  });
  it('charges a single product its build fee, which includes month one', () => {
    expect(calculateEstimate({socialPlanId:'social-basic',isFounding:false}).payNow).toEqual({usd:299,gbp:239});
    expect(calculateEstimate({appPlanId:'app-standard',isFounding:false}).payNow).toEqual({usd:449,gbp:329});
  });
  it('has fixed extras', () => {
    expect(extras.audit.price).toEqual({usd:490,gbp:370});
    expect(extras.storePublishing.price).toEqual({usd:390,gbp:290});
  });
  it('states the consultation fee comes off the build fee', () => {
    expect(extras.audit.note).toMatch(/Deducted in full from your build fee/);
  });
  it('discounts any two products by 10 percent, rounded up, on build fee and monthly', () => {
    // app-simple 99 + website launch 149 = 248 -> 223.2 -> 224; builds 299 + 449 = 748 -> 673.2 -> 674
    const a = calculateEstimate({appPlanId:'app-simple',websitePlanId:'launch',isFounding:false});
    expect(a.monthly).toEqual({usd:224,gbp:170});
    expect(a.payNow).toEqual({usd:674,gbp:512});
    // social-basic 99 + website grow 299 = 398 -> 358.2 -> 359; builds 299 + 899 = 1198 -> 1078.2 -> 1079
    const b = calculateEstimate({socialPlanId:'social-basic',websitePlanId:'grow',isFounding:false});
    expect(b.monthly).toEqual({usd:359,gbp:269});
    expect(b.payNow).toEqual({usd:1079,gbp:809});
    expect(b.hasBundle).toBe(true);
  });
  it('gives no discount for a single product', () => {
    const e = calculateEstimate({appPlanId:'app-simple',isFounding:false});
    expect(e.monthlySaving).toEqual({usd:0,gbp:0});
    expect(e.buildSaving).toEqual({usd:0,gbp:0});
  });
  it('applies founding 30 percent to all products, rounding whole units', () => {
    expect(foundingMonthly({usd:79,gbp:59})).toEqual({usd:55,gbp:41});
    expect(calculateEstimate({websitePlanId:'scale',isFounding:true}).monthly).toEqual({usd:349,gbp:265});
    expect(calculateEstimate({socialPlanId:'social-basic',isFounding:true}).monthly).toEqual({usd:69,gbp:55});
  });
  it('applies bundle then founding, rounding only at the end', () => {
    expect(calculateEstimate({appPlanId:'app-simple',socialPlanId:'social-basic',isFounding:true}).monthly).toEqual({usd:125,gbp:100});
  });
});
