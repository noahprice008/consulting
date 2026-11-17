import { describe, it, expect } from 'vitest';
import { appPlans, socialPlans, packages, extras, foundingMonthly, calculateEstimate } from './pricing';

describe('fixed product pricing', () => {
  it.each([
    ['apps', appPlans, [[79,59],[149,109],[299,219]]],
    ['social', socialPlans, [[199,149],[349,259],[549,409]]],
    ['websites', packages, [[149,109],[349,259],[699,519]]],
  ] as const)('%s monthly prices', (_, plans, expected) => {
    expect(plans.map(p => [p.monthly.usd, p.monthly.gbp])).toEqual(expected);
  });
  it('retains plan IDs', () => {
    expect([...appPlans,...socialPlans,...packages].map(p=>p.id)).toEqual(['app-simple','app-standard','app-complete','social-basic','social-plus','social-full','launch','grow','scale']);
  });
  it('uses matching app and website build fees', () => {
    const expected = [{usd:490,gbp:370},{usd:1290,gbp:970},{usd:2490,gbp:1870}];
    expect(appPlans.map(p=>p.build)).toEqual(expected);
    expect(packages.map(p=>p.setup)).toEqual(expected);
  });
  it('charges social first month without a build fee', () => {
    expect(socialPlans.map(p=>p.build)).toEqual(Array(3).fill({usd:0,gbp:0}));
    expect(calculateEstimate({socialPlanId:'social-basic',isFounding:false}).payNow).toEqual({usd:199,gbp:149});
  });
  it('has fixed extras', () => {
    expect(extras.audit.price).toEqual({usd:490,gbp:370});
    expect(extras.storePublishing.price).toEqual({usd:390,gbp:290});
  });
  it('discounts any two products by 10 percent in their own currencies', () => {
    expect(calculateEstimate({appPlanId:'app-simple',websitePlanId:'launch',isFounding:false}).monthly).toEqual({usd:205,gbp:151});
    expect(calculateEstimate({socialPlanId:'social-basic',websitePlanId:'grow',isFounding:false}).monthly).toEqual({usd:493,gbp:367});
    expect(calculateEstimate({appPlanId:'app-simple',socialPlanId:'social-basic',isFounding:false}).monthly).toEqual({usd:250,gbp:187});
  });
  it('applies founding 30 percent to all products, rounding whole units', () => {
    expect(foundingMonthly({usd:79,gbp:59})).toEqual({usd:55,gbp:41});
    expect(calculateEstimate({websitePlanId:'scale',isFounding:true}).monthly).toEqual({usd:489,gbp:363});
    expect(calculateEstimate({socialPlanId:'social-basic',isFounding:true}).monthly).toEqual({usd:139,gbp:104});
  });
  it('applies bundle then founding, rounding only at the end', () => {
    expect(calculateEstimate({appPlanId:'app-simple',socialPlanId:'social-basic',isFounding:true}).monthly).toEqual({usd:175,gbp:131});
  });
});
