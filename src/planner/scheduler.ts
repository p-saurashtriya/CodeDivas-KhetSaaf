import { SAMPLE_RATES, SAMPLE_TODAY, SAMPLE_TONNES_PER_ACRE, TRUCK_CAPACITY_T } from './sampleData';
import type {
  Baler,
  Buyer,
  DailyDispatchSummary,
  Depot,
  Farm,
  Job,
  MoneyBreakdown,
  PlanMode,
  PlannerInput,
  PlanSummary,
  Point,
  ReplanFarmChange,
  ReplanResult,
  TruckLoad,
  TruckLoadSegment,
} from './types';

export const MISSED_REASON = 'No baler free before the sowing deadline';

export function distanceKm(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function roundKm(value: number): number {
  return Math.round(value * 10) / 10;
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function diffDays(laterIso: string, earlierIso: string): number {
  const [y1, m1, d1] = laterIso.split('-').map(Number);
  const [y2, m2, d2] = earlierIso.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t1 - t2) / 86400000);
}

export function formatShortDate(isoDate: string | null): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export function isAtRisk(assignedDate: string | null, deadline: string): boolean {
  if (!assignedDate) return false;
  const buffer = diffDays(deadline, assignedDate);
  return buffer === 0 || buffer === 1;
}

export function calculateMoney(
  acres: number,
  tonnesPerAcre = SAMPLE_TONNES_PER_ACRE,
  rates: { buyerPerT: number; balingPerT: number; transportPerT: number } = SAMPLE_RATES,
): MoneyBreakdown {
  const tonnes = acres * tonnesPerAcre;
  const buyerPayment = tonnes * rates.buyerPerT;
  const balingCost = tonnes * rates.balingPerT;
  const transportCost = tonnes * rates.transportPerT;
  return {
    tonnes,
    buyerPayment,
    balingCost,
    transportCost,
    farmerNet: buyerPayment - balingCost - transportCost,
  };
}

interface PendingFarmLoad {
  farm: Farm;
  remainingT: number;
}

/**
 * Splits a day's baled straw into <= 10 t truck loads, grouping nearby farms
 * where truck capacity allows. Tonnes above buyer.dailyCapacityT go to the depot.
 * Returns loads and straight-line total truck km (starting from farm -> optional next farm -> destination).
 */
export function buildDailyTruckLoads(
  date: string,
  dayFarms: Farm[],
  buyer: Buyer,
  depot: Depot,
  tonnesPerAcre = SAMPLE_TONNES_PER_ACRE,
): DailyDispatchSummary {
  const pending: PendingFarmLoad[] = dayFarms
    .slice()
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.bookedOrder - b.bookedOrder)
    .map((farm) => ({ farm, remainingT: farm.acres * tonnesPerAcre }));

  const baledTonnes = pending.reduce((sum, p) => sum + p.remainingT, 0);
  let remainingBuyerCap = Math.max(0, buyer.dailyCapacityT);
  const loads: TruckLoad[] = [];
  let loadIndex = 1;

  while (pending.some((p) => p.remainingT > 1e-9)) {
    const first = pending.find((p) => p.remainingT > 1e-9)!;
    const isBuyerLoad = remainingBuyerCap > 1e-9;
    const destination: 'buyer' | 'depot' = isBuyerLoad ? 'buyer' : 'depot';
    let truckRemaining = isBuyerLoad
      ? Math.min(TRUCK_CAPACITY_T, remainingBuyerCap)
      : TRUCK_CAPACITY_T;

    const segments: TruckLoadSegment[] = [];
    let currentPoint: Point = first.farm;
    let routeKm = 0;

    // Take as much as fits from the starting farm.
    const takeFirst = Math.min(first.remainingT, truckRemaining);
    segments.push({
      farmId: first.farm.id,
      farmName: first.farm.name,
      village: first.farm.village,
      tonnes: roundKm(takeFirst),
    });
    first.remainingT -= takeFirst;
    truckRemaining -= takeFirst;

    // Group nearby farms with remaining straw if truck still has room.
    while (truckRemaining > 1e-9) {
      const candidates = pending
        .filter((p) => p.remainingT > 1e-9)
        .sort((a, b) => distanceKm(currentPoint, a.farm) - distanceKm(currentPoint, b.farm));
      if (candidates.length === 0) break;
      const next = candidates[0];
      const take = Math.min(next.remainingT, truckRemaining);
      routeKm += distanceKm(currentPoint, next.farm);
      currentPoint = next.farm;
      segments.push({
        farmId: next.farm.id,
        farmName: next.farm.name,
        village: next.farm.village,
        tonnes: roundKm(take),
      });
      next.remainingT -= take;
      truckRemaining -= take;
    }

    const destPoint: Point = destination === 'buyer' ? buyer : depot;
    routeKm += distanceKm(currentPoint, destPoint);

    const totalTonnes = roundKm(segments.reduce((sum, s) => sum + s.tonnes, 0));
    if (isBuyerLoad) {
      remainingBuyerCap = Math.max(0, remainingBuyerCap - totalTonnes);
    }

    loads.push({
      id: `${date}-L${loadIndex++}`,
      date,
      segments,
      totalTonnes,
      destination,
      distanceKm: roundKm(routeKm),
    });
  }

  const toBuyerTonnes = roundKm(
    loads.filter((l) => l.destination === 'buyer').reduce((sum, l) => sum + l.totalTonnes, 0),
  );
  const toDepotTonnes = roundKm(
    loads.filter((l) => l.destination === 'depot').reduce((sum, l) => sum + l.totalTonnes, 0),
  );
  const truckKm = roundKm(loads.reduce((sum, l) => sum + l.distanceKm, 0));

  return {
    date,
    baledTonnes: roundKm(baledTonnes),
    toBuyerTonnes,
    toDepotTonnes,
    loads,
    truckKm,
  };
}

export function runPlan(input: PlannerInput): PlanSummary {
  const {
    farms,
    balers,
    buyer,
    depot,
    mode,
    today = SAMPLE_TODAY,
    tonnesPerAcre = SAMPLE_TONNES_PER_ACRE,
    completedJobs = [],
  } = input;

  if (farms.length === 0) {
    return {
      mode,
      jobs: [],
      loads: [],
      dailyDispatch: [],
      missedCount: 0,
      totalToCollectT: 0,
      scheduledCollectT: 0,
      totalDepotT: 0,
      totalTruckKm: 0,
    };
  }

  const farmById = new Map(farms.map((f) => [f.id, f]));
  const completedByFarm = new Map<string, Job>();
  for (const cj of completedJobs) {
    if (cj.status === 'Baled' || cj.status === 'Delivered') {
      completedByFarm.set(cj.farmId, { ...cj });
    }
  }

  const workingBalers = balers
    .filter((b) => b.working)
    .map((b) => ({ id: b.id, x: b.x, y: b.y }));

  const jobsByFarm = new Map<string, Job>(completedByFarm);
  const unscheduled = new Set(farms.filter((f) => !completedByFarm.has(f.id)).map((f) => f.id));
  const scheduledFarmsByDate = new Map<string, Farm[]>();

  // Include completed jobs on their dates for truck calculation.
  for (const cj of completedByFarm.values()) {
    const farm = farmById.get(cj.farmId);
    if (farm && cj.date) {
      const list = scheduledFarmsByDate.get(cj.date) ?? [];
      list.push(farm);
      scheduledFarmsByDate.set(cj.date, list);
    }
  }

  // Advance day by day from today through the latest deadline among unscheduled farms.
  const maxDeadline = farms.reduce((max, f) => (f.deadline > max ? f.deadline : max), today);
  let currentDate = today;

  // Guard against degenerate dates: iterate at most max(0, diffDays)+1 days.
  const totalDays = Math.max(0, diffDays(maxDeadline, today)) + 1;

  for (let step = 0; step < totalDays && unscheduled.size > 0; step++) {
    // Any farm whose deadline has already passed is Missed.
    for (const farmId of Array.from(unscheduled)) {
      const farm = farmById.get(farmId)!;
      if (farm.deadline < currentDate) {
        jobsByFarm.set(farmId, {
          farmId,
          balerId: null,
          date: null,
          status: 'Missed',
          reason: MISSED_REASON,
          atRisk: false,
          tonnes: farm.acres * tonnesPerAcre,
          distanceKm: 0,
        });
        unscheduled.delete(farmId);
      }
    }

    // Eligible farms: harvested on or before currentDate, unbaled, deadline >= currentDate.
    const eligible = Array.from(unscheduled)
      .map((id) => farmById.get(id)!)
      .filter((f) => f.harvestDate <= currentDate && f.deadline >= currentDate);

    if (mode === 'our-plan') {
      eligible.sort(
        (a, b) => a.deadline.localeCompare(b.deadline) || a.bookedOrder - b.bookedOrder,
      );
    } else {
      eligible.sort((a, b) => a.bookedOrder - b.bookedOrder);
    }

    const freeBalers = workingBalers.slice();

    for (const farm of eligible) {
      if (freeBalers.length === 0) break;

      // Pick the nearer free baler (tie-break by baler id order).
      let bestIdx = 0;
      let bestDist = distanceKm(freeBalers[0], farm);
      for (let i = 1; i < freeBalers.length; i++) {
        const d = distanceKm(freeBalers[i], farm);
        if (d < bestDist - 1e-9 || (Math.abs(d - bestDist) <= 1e-9 && freeBalers[i].id < freeBalers[bestIdx].id)) {
          bestDist = d;
          bestIdx = i;
        }
      }

      const [chosen] = freeBalers.splice(bestIdx, 1);
      // Update baler's position for the next day.
      const tracker = workingBalers.find((b) => b.id === chosen.id);
      if (tracker) {
        tracker.x = farm.x;
        tracker.y = farm.y;
      }

      jobsByFarm.set(farm.id, {
        farmId: farm.id,
        balerId: chosen.id,
        date: currentDate,
        status: 'Scheduled',
        reason:
          mode === 'our-plan'
            ? 'Earliest sowing deadline served first'
            : 'Assigned in booking order',
        atRisk: isAtRisk(currentDate, farm.deadline),
        tonnes: farm.acres * tonnesPerAcre,
        distanceKm: roundKm(bestDist),
      });

      const dayList = scheduledFarmsByDate.get(currentDate) ?? [];
      dayList.push(farm);
      scheduledFarmsByDate.set(currentDate, dayList);
      unscheduled.delete(farm.id);
    }

    currentDate = addDays(currentDate, 1);
  }

  // Mark any remaining unscheduled farms as Missed (e.g. deadline passed or no balers).
  for (const farmId of unscheduled) {
    const farm = farmById.get(farmId)!;
    jobsByFarm.set(farmId, {
      farmId,
      balerId: null,
      date: null,
      status: 'Missed',
      reason: MISSED_REASON,
      atRisk: false,
      tonnes: farm.acres * tonnesPerAcre,
      distanceKm: 0,
    });
  }

  // Order jobs to match the mode for display clarity:
  // Scheduled jobs by date then baler (or deadline/bookedOrder), missed farms at the end.
  const orderedJobs = Array.from(jobsByFarm.values()).sort((a, b) => {
    const aMissed = a.status === 'Missed' ? 1 : 0;
    const bMissed = b.status === 'Missed' ? 1 : 0;
    if (aMissed !== bMissed) return aMissed - bMissed;
    if (a.date && b.date && a.date !== b.date) return a.date.localeCompare(b.date);
    const fa = farmById.get(a.farmId)!;
    const fb = farmById.get(b.farmId)!;
    if (mode === 'our-plan') {
      return fa.deadline.localeCompare(fb.deadline) || fa.bookedOrder - fb.bookedOrder;
    }
    return fa.bookedOrder - fb.bookedOrder;
  });

  // Compute daily truck dispatch & total straight-line km.
  const sortedDates = Array.from(scheduledFarmsByDate.keys()).sort();
  const dailyDispatch: DailyDispatchSummary[] = sortedDates.map((date) =>
    buildDailyTruckLoads(date, scheduledFarmsByDate.get(date)!, buyer, depot, tonnesPerAcre),
  );
  const loads = dailyDispatch.flatMap((d) => d.loads);

  const missedCount = orderedJobs.filter((j) => j.status === 'Missed').length;
  const totalToCollectT = roundKm(farms.reduce((sum, f) => sum + f.acres * tonnesPerAcre, 0));
  const scheduledCollectT = roundKm(
    orderedJobs.filter((j) => j.status !== 'Missed').reduce((sum, j) => sum + j.tonnes, 0),
  );
  const totalDepotT = roundKm(dailyDispatch.reduce((sum, d) => sum + d.toDepotTonnes, 0));
  const totalTruckKm = roundKm(dailyDispatch.reduce((sum, d) => sum + d.truckKm, 0));

  return {
    mode,
    jobs: orderedJobs,
    loads,
    dailyDispatch,
    missedCount,
    totalToCollectT,
    scheduledCollectT,
    totalDepotT,
    totalTruckKm,
  };
}

export function replanOnBreakdown(params: {
  previousPlan: PlanSummary;
  farms: Farm[];
  balers: Baler[];
  brokenBalerIds: string[];
  brokenOnDate?: string;
  buyer: Buyer;
  depot: Depot;
  today?: string;
  tonnesPerAcre?: number;
  completedJobs?: Job[];
}): ReplanResult {
  const {
    previousPlan,
    farms,
    balers,
    brokenBalerIds,
    brokenOnDate = SAMPLE_TODAY,
    buyer,
    depot,
    today = SAMPLE_TODAY,
    tonnesPerAcre = SAMPLE_TONNES_PER_ACRE,
    completedJobs,
  } = params;

  const brokenSet = new Set(brokenBalerIds);
  const updatedBalers: Baler[] = balers.map((b) => ({
    ...b,
    working: brokenSet.has(b.id) ? false : b.working,
  }));

  const keptCompleted =
    completedJobs ??
    previousPlan.jobs.filter((j) => j.status === 'Baled' || j.status === 'Delivered');

  const newPlan = runPlan({
    farms,
    balers: updatedBalers,
    buyer,
    depot,
    mode: 'our-plan',
    today,
    tonnesPerAcre,
    completedJobs: keptCompleted,
  });

  const farmById = new Map(farms.map((f) => [f.id, f]));
  const prevByFarm = new Map(previousPlan.jobs.map((j) => [j.farmId, j]));
  const nextByFarm = new Map(newPlan.jobs.map((j) => [j.farmId, j]));

  const changes: ReplanFarmChange[] = farms
    .map((farm) => {
      const prev = prevByFarm.get(farm.id);
      const next = nextByFarm.get(farm.id);
      const oldDate = prev?.date ?? null;
      const oldBalerId = prev?.balerId ?? null;
      const newDate = next?.date ?? null;
      const newBalerId = next?.balerId ?? null;
      const newStatus = next?.status ?? 'Missed';

      let changeType: ReplanFarmChange['changeType'] = 'unchanged';
      if (newStatus === 'Missed') {
        changeType = 'missed';
      } else if (oldDate !== newDate || oldBalerId !== newBalerId) {
        changeType = 'moved';
      }

      return {
        farmId: farm.id,
        farmName: farm.name,
        village: farm.village,
        deadline: farm.deadline,
        oldDate,
        oldBalerId,
        newDate,
        newBalerId,
        newStatus,
        reason: next?.reason ?? null,
        atRisk: next?.atRisk ?? false,
        changeType,
      };
    })
    .sort((a, b) => {
      const rank = { missed: 0, moved: 1, unchanged: 2 };
      if (rank[a.changeType] !== rank[b.changeType]) return rank[a.changeType] - rank[b.changeType];
      const fa = farmById.get(a.farmId)!;
      const fb = farmById.get(b.farmId)!;
      return fa.deadline.localeCompare(fb.deadline) || fa.bookedOrder - fb.bookedOrder;
    });

  return {
    brokenBalerIds,
    brokenOnDate,
    previousPlan,
    newPlan,
    changes,
    movedCount: changes.filter((c) => c.changeType === 'moved').length,
    unchangedCount: changes.filter((c) => c.changeType === 'unchanged').length,
    missedCount: changes.filter((c) => c.changeType === 'missed').length,
  };
}

export function applyManualOverride(params: {
  plan: PlanSummary;
  farms: Farm[];
  balers: Baler[];
  buyer: Buyer;
  depot: Depot;
  farmId: string;
  newDate: string;
  newBalerId: string;
  tonnesPerAcre?: number;
}): { plan: PlanSummary; warnings: string[] } {
  const { plan, farms, balers, buyer, depot, farmId, newDate, newBalerId, tonnesPerAcre = SAMPLE_TONNES_PER_ACRE } = params;
  const farm = farms.find((f) => f.id === farmId);
  if (!farm) return { plan, warnings: ['Farm not found.'] };

  const warnings: string[] = [];
  if (newDate > farm.deadline) {
    warnings.push(
      `Warning: ${formatShortDate(newDate)} is after ${farm.name}'s sowing deadline (${formatShortDate(farm.deadline)}).`,
    );
  }
  if (newDate < farm.harvestDate) {
    warnings.push(
      `Warning: ${formatShortDate(newDate)} is before harvest date (${formatShortDate(farm.harvestDate)}).`,
    );
  }
  const targetBaler = balers.find((b) => b.id === newBalerId);
  if (targetBaler && !targetBaler.working) {
    warnings.push(`Warning: ${targetBaler.name} is currently marked broken.`);
  }
  const conflict = plan.jobs.find(
    (j) => j.farmId !== farmId && j.date === newDate && j.balerId === newBalerId && j.status !== 'Missed',
  );
  if (conflict) {
    const other = farms.find((f) => f.id === conflict.farmId);
    warnings.push(
      `Warning: Baler ${newBalerId} is already assigned to ${other?.name ?? 'another farm'} on ${formatShortDate(newDate)}.`,
    );
  }

  const nextJobs: Job[] = plan.jobs.map((job) => {
    if (job.farmId !== farmId) return job;
    const missedDeadline = newDate > farm.deadline;
    return {
      ...job,
      date: newDate,
      balerId: newBalerId,
      status: missedDeadline ? 'Missed' : job.status === 'Missed' ? 'Scheduled' : job.status,
      reason: missedDeadline
        ? `Manual override after sowing deadline (${formatShortDate(farm.deadline)})`
        : 'Manually updated by nodal officer',
      atRisk: !missedDeadline && isAtRisk(newDate, farm.deadline),
      distanceKm: targetBaler ? roundKm(distanceKm(targetBaler, farm)) : job.distanceKm,
    };
  });

  // Recalculate truck dispatch & km for the modified plan.
  const farmsByDate = new Map<string, Farm[]>();
  for (const job of nextJobs) {
    if (!job.date || job.status === 'Missed') continue;
    const f = farms.find((item) => item.id === job.farmId);
    if (!f) continue;
    const list = farmsByDate.get(job.date) ?? [];
    list.push(f);
    farmsByDate.set(job.date, list);
  }
  const sortedDates = Array.from(farmsByDate.keys()).sort();
  const dailyDispatch = sortedDates.map((date) =>
    buildDailyTruckLoads(date, farmsByDate.get(date)!, buyer, depot, tonnesPerAcre),
  );
  const loads = dailyDispatch.flatMap((d) => d.loads);

  const updatedPlan: PlanSummary = {
    ...plan,
    jobs: nextJobs,
    loads,
    dailyDispatch,
    missedCount: nextJobs.filter((j) => j.status === 'Missed').length,
    scheduledCollectT: roundKm(
      nextJobs.filter((j) => j.status !== 'Missed').reduce((sum, j) => sum + j.tonnes, 0),
    ),
    totalDepotT: roundKm(dailyDispatch.reduce((sum, d) => sum + d.toDepotTonnes, 0)),
    totalTruckKm: roundKm(dailyDispatch.reduce((sum, d) => sum + d.truckKm, 0)),
  };

  return { plan: updatedPlan, warnings };
}

export function hydratePlanFromJobs(params: {
  mode: PlanMode;
  jobs: Job[];
  farms: Farm[];
  buyer: Buyer;
  depot: Depot;
  tonnesPerAcre?: number;
}): PlanSummary {
  const { mode, jobs, farms, buyer, depot, tonnesPerAcre = SAMPLE_TONNES_PER_ACRE } = params;
  const farmById = new Map(farms.map((f) => [f.id, f]));
  const farmsByDate = new Map<string, Farm[]>();

  for (const job of jobs) {
    if (!job.date || job.status === 'Missed') continue;
    const farm = farmById.get(job.farmId);
    if (!farm) continue;
    const list = farmsByDate.get(job.date) ?? [];
    list.push(farm);
    farmsByDate.set(job.date, list);
  }

  const sortedDates = Array.from(farmsByDate.keys()).sort();
  const dailyDispatch = sortedDates.map((date) =>
    buildDailyTruckLoads(date, farmsByDate.get(date)!, buyer, depot, tonnesPerAcre),
  );
  const loads = dailyDispatch.flatMap((d) => d.loads);

  return {
    mode,
    jobs,
    loads,
    dailyDispatch,
    missedCount: jobs.filter((j) => j.status === 'Missed').length,
    totalToCollectT: roundKm(farms.reduce((sum, f) => sum + f.acres * tonnesPerAcre, 0)),
    scheduledCollectT: roundKm(
      jobs.filter((j) => j.status !== 'Missed').reduce((sum, j) => sum + j.tonnes, 0),
    ),
    totalDepotT: roundKm(dailyDispatch.reduce((sum, d) => sum + d.toDepotTonnes, 0)),
    totalTruckKm: roundKm(dailyDispatch.reduce((sum, d) => sum + d.truckKm, 0)),
  };
}
