import { describe, expect, it } from 'vitest';
import { cloneSampleData } from './sampleData';
import { calculateMoney, MISSED_REASON, replanOnBreakdown, runPlan } from './scheduler';

function findJob(plan: ReturnType<typeof runPlan>, name: string, farms: ReturnType<typeof cloneSampleData>['farms']) {
  const farm = farms.find((f) => f.name === name)!;
  return plan.jobs.find((j) => j.farmId === farm.id)!;
}

describe('KhetSaaf Planner Acceptance Tests (PRD §9)', () => {
  it('Test 1 — Booking order: 4 Nov Sukhwinder & Manjit, 5 Nov Gurmeet, Harpreet Missed', () => {
    const data = cloneSampleData();
    const plan = runPlan({ ...data, mode: 'booking-order' });

    expect(findJob(plan, 'Sukhwinder Gill', data.farms).date).toBe('2026-11-04');
    expect(findJob(plan, 'Manjit Sandhu', data.farms).date).toBe('2026-11-04');
    expect(findJob(plan, 'Gurmeet Kaur', data.farms).date).toBe('2026-11-05');

    const harpreet = findJob(plan, 'Harpreet Singh', data.farms);
    expect(harpreet.status).toBe('Missed');
    expect(harpreet.date).toBeNull();
    expect(harpreet.reason).toBe(MISSED_REASON);
    expect(plan.missedCount).toBe(1);
    expect(plan.totalTruckKm).toBeGreaterThan(0);
  });

  it('Test 2 — Our plan: 4 Nov Harpreet & Gurmeet, 5 Nov Sukhwinder & Manjit (0 missed)', () => {
    const data = cloneSampleData();
    const plan = runPlan({ ...data, mode: 'our-plan' });

    expect(findJob(plan, 'Harpreet Singh', data.farms).date).toBe('2026-11-04');
    expect(findJob(plan, 'Gurmeet Kaur', data.farms).date).toBe('2026-11-04');
    expect(findJob(plan, 'Sukhwinder Gill', data.farms).date).toBe('2026-11-05');
    expect(findJob(plan, 'Manjit Sandhu', data.farms).date).toBe('2026-11-05');
    expect(plan.missedCount).toBe(0);
    expect(plan.totalToCollectT).toBe(58);
    expect(findJob(plan, 'Harpreet Singh', data.farms).atRisk).toBe(true);
    expect(findJob(plan, 'Gurmeet Kaur', data.farms).atRisk).toBe(false);
    // Baler B took Gurmeet at (4,7) which is nearer to Sukhwinder (6,4) than A at (2,2).
    expect(findJob(plan, 'Sukhwinder Gill', data.farms).balerId).toBe('B');
    expect(findJob(plan, 'Manjit Sandhu', data.farms).balerId).toBe('A');
  });

  it('Test 3 — Break Baler B on 4 Nov before any job starts', () => {
    const data = cloneSampleData();
    const initial = runPlan({ ...data, mode: 'our-plan' });
    const replan = replanOnBreakdown({
      previousPlan: initial,
      farms: data.farms,
      balers: data.balers,
      brokenBalerIds: ['B'],
      brokenOnDate: '2026-11-04',
      buyer: data.buyer,
      depot: data.depot,
      today: data.today,
      tonnesPerAcre: data.tonnesPerAcre,
    });

    expect(findJob(replan.newPlan, 'Harpreet Singh', data.farms).date).toBe('2026-11-04');
    expect(findJob(replan.newPlan, 'Gurmeet Kaur', data.farms).date).toBe('2026-11-05');
    expect(findJob(replan.newPlan, 'Sukhwinder Gill', data.farms).date).toBe('2026-11-06');
    expect(findJob(replan.newPlan, 'Manjit Sandhu', data.farms).date).toBe('2026-11-07');
    expect(replan.movedCount).toBe(3);
    expect(replan.unchangedCount).toBe(1);
    expect(replan.missedCount).toBe(0);
  });

  it('Test 4 — Break both balers: all four farms Missed, no crash', () => {
    const data = cloneSampleData();
    const initial = runPlan({ ...data, mode: 'our-plan' });
    const replan = replanOnBreakdown({
      previousPlan: initial,
      farms: data.farms,
      balers: data.balers,
      brokenBalerIds: ['A', 'B'],
      brokenOnDate: '2026-11-04',
      buyer: data.buyer,
      depot: data.depot,
      today: data.today,
      tonnesPerAcre: data.tonnesPerAcre,
    });

    expect(replan.newPlan.missedCount).toBe(4);
    expect(replan.missedCount).toBe(4);
    expect(replan.newPlan.totalTruckKm).toBe(0);
    for (const job of replan.newPlan.jobs) {
      expect(job.status).toBe('Missed');
      expect(job.reason).toBe(MISSED_REASON);
    }
  });

  it('Test 5 — Buyer capacity 20 t on 4 Nov sends 20 t to buyer and 8 t to depot', () => {
    const data = cloneSampleData();
    data.buyer.dailyCapacityT = 20;
    const plan = runPlan({ ...data, mode: 'our-plan' });
    const nov4 = plan.dailyDispatch.find((d) => d.date === '2026-11-04')!;

    expect(nov4.baledTonnes).toBe(28);
    expect(nov4.toBuyerTonnes).toBe(20);
    expect(nov4.toDepotTonnes).toBe(8);
    for (const load of nov4.loads) {
      expect(load.totalTonnes).toBeLessThanOrEqual(10);
    }
  });

  it('Test 6 — New booking Balwinder Singh (7 ac, harvest 4 Nov, deadline 7 Nov) gets date <= 7 Nov', () => {
    const data = cloneSampleData();
    data.farms.push({
      id: 'farm-balwinder',
      name: 'Balwinder Singh',
      village: 'Kishanpura',
      x: 3,
      y: 2,
      acres: 7,
      harvestDate: '2026-11-04',
      deadline: '2026-11-07',
      bookedOrder: 5,
      status: 'Booked',
    });
    const plan = runPlan({ ...data, mode: 'our-plan' });
    const balwinder = findJob(plan, 'Balwinder Singh', data.farms);
    expect(balwinder.status).toBe('Scheduled');
    expect(balwinder.date).not.toBeNull();
    expect(balwinder.date! <= '2026-11-07').toBe(true);
  });

  it('Money example (PRD §10): 7 acres (14 t) => 25,200 - 14,000 - 7,000 = 4,200', () => {
    const m = calculateMoney(7, 2);
    expect(m.tonnes).toBe(14);
    expect(m.buyerPayment).toBe(25200);
    expect(m.balingCost).toBe(14000);
    expect(m.transportCost).toBe(7000);
    expect(m.farmerNet).toBe(4200);
  });
});
