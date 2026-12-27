import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { cloneSampleData } from '../planner/sampleData';
import type { Baler, Buyer, Depot, Farm, Job, PlanMode } from '../planner/types';

export interface WorkspaceState {
  farms: Farm[];
  balers: Baler[];
  buyer: Buyer;
  depot: Depot;
  today: string;
  tonnesPerAcre: number;
  approvedMode: PlanMode | null;
  jobs: Job[];
  source: 'supabase' | 'sample-preview';
  warning?: string;
}

export async function loadWorkspace(): Promise<WorkspaceState> {
  const seed = cloneSampleData();

  if (!isSupabaseConfigured || !supabase) {
    return {
      ...seed,
      approvedMode: null,
      jobs: [],
      source: 'sample-preview',
      warning:
        'Supabase keys are not configured in .env yet. Showing PRD sample data in session memory.',
    };
  }

  try {
    const [farmsRes, balersRes, buyersRes, depotsRes, jobsRes, metaRes] = await Promise.all([
      supabase.from('farms').select('*').order('booked_order', { ascending: true }),
      supabase.from('balers').select('*').order('id', { ascending: true }),
      supabase.from('buyers').select('*').limit(1),
      supabase.from('depots').select('*').limit(1),
      supabase.from('jobs').select('*'),
      supabase.from('app_state').select('*').eq('id', 'default').maybeSingle(),
    ]);

    const firstError =
      farmsRes.error ??
      balersRes.error ??
      buyersRes.error ??
      depotsRes.error ??
      jobsRes.error ??
      metaRes.error;

    if (firstError) {
      return {
        ...seed,
        approvedMode: null,
        jobs: [],
        source: 'sample-preview',
        warning: `Supabase query failed: ${firstError.message}`,
      };
    }

    const farms: Farm[] = (farmsRes.data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      village: r.village,
      x: Number(r.x),
      y: Number(r.y),
      acres: Number(r.acres),
      harvestDate: r.harvest_date,
      deadline: r.deadline,
      bookedOrder: Number(r.booked_order),
      status: r.status,
    }));

    const balers: Baler[] = (balersRes.data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      x: Number(r.x),
      y: Number(r.y),
      working: Boolean(r.working),
    }));

    const buyerRow = buyersRes.data?.[0];
    const buyer: Buyer = buyerRow
      ? {
          id: buyerRow.id,
          name: buyerRow.name,
          x: Number(buyerRow.x),
          y: Number(buyerRow.y),
          dailyCapacityT: Number(buyerRow.daily_capacity_t),
          pricePerT: Number(buyerRow.price_per_t),
        }
      : seed.buyer;

    const depotRow = depotsRes.data?.[0];
    const depot: Depot = depotRow
      ? {
          id: depotRow.id,
          name: depotRow.name,
          x: Number(depotRow.x),
          y: Number(depotRow.y),
          storedT: Number(depotRow.stored_t),
        }
      : seed.depot;

    const jobs: Job[] = (jobsRes.data ?? []).map((r) => ({
      farmId: r.farm_id,
      balerId: r.baler_id,
      date: r.scheduled_date,
      status: r.status,
      reason: r.reason,
      atRisk: Boolean(r.at_risk),
      tonnes: Number(r.tonnes),
      distanceKm: Number(r.distance_km),
    }));

    return {
      farms: farms.length > 0 ? farms : seed.farms,
      balers: balers.length > 0 ? balers : seed.balers,
      buyer,
      depot,
      today: metaRes.data?.today_date ?? seed.today,
      tonnesPerAcre: Number(metaRes.data?.tonnes_per_acre ?? seed.tonnesPerAcre),
      approvedMode: (metaRes.data?.approved_mode as PlanMode | null) ?? null,
      jobs,
      source: 'supabase',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Supabase error';
    return {
      ...seed,
      approvedMode: null,
      jobs: [],
      source: 'sample-preview',
      warning: `Could not reach Supabase: ${message}`,
    };
  }
}

export async function savePlanToSupabase(params: {
  mode: PlanMode;
  jobs: Job[];
  balers: Baler[];
  approved: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase not configured in .env.' };
  }

  const jobRows = params.jobs.map((j) => ({
    farm_id: j.farmId,
    baler_id: j.balerId,
    scheduled_date: j.date,
    status: j.status,
    reason: j.reason,
    at_risk: j.atRisk,
    tonnes: j.tonnes,
    distance_km: j.distanceKm,
  }));

  const balerRows = params.balers.map((b) => ({
    id: b.id,
    name: b.name,
    x: b.x,
    y: b.y,
    working: b.working,
  }));

  const [balerRes, jobsRes, stateRes] = await Promise.all([
    supabase.from('balers').upsert(balerRows),
    supabase.from('jobs').upsert(jobRows, { onConflict: 'farm_id' }),
    supabase.from('app_state').upsert({
      id: 'default',
      approved_mode: params.approved ? params.mode : null,
      updated_at: new Date().toISOString(),
    }),
  ]);

  const err = balerRes.error ?? jobsRes.error ?? stateRes.error;
  return err ? { ok: false, error: err.message } : { ok: true };
}

export async function resetSampleDataInSupabase(): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase not configured in .env.' };
  }
  const seed = cloneSampleData();
  const sampleFarmIds = seed.farms.map((f) => f.id);
  const [delJobs, balersRes, farmsRes, buyerRes, depotRes, stateRes] = await Promise.all([
    supabase.from('jobs').delete().neq('farm_id', ''),
    supabase.from('balers').upsert(seed.balers),
    supabase.from('farms').upsert(
      seed.farms.map((f) => ({
        id: f.id,
        name: f.name,
        village: f.village,
        x: f.x,
        y: f.y,
        acres: f.acres,
        harvest_date: f.harvestDate,
        deadline: f.deadline,
        booked_order: f.bookedOrder,
        status: f.status,
      })),
    ),
    supabase.from('buyers').upsert({
      id: seed.buyer.id,
      name: seed.buyer.name,
      x: seed.buyer.x,
      y: seed.buyer.y,
      daily_capacity_t: seed.buyer.dailyCapacityT,
      price_per_t: seed.buyer.pricePerT,
    }),
    supabase.from('depots').upsert({
      id: seed.depot.id,
      name: seed.depot.name,
      x: seed.depot.x,
      y: seed.depot.y,
      stored_t: seed.depot.storedT,
    }),
    supabase.from('app_state').upsert({
      id: 'default',
      today_date: seed.today,
      tonnes_per_acre: seed.tonnesPerAcre,
      approved_mode: null,
      updated_at: new Date().toISOString(),
    }),
  ]);

  // Best-effort cleanup of any extra demo bookings (safe even if delete policy wasn't added).
  await supabase
    .from('farms')
    .delete()
    .not('id', 'in', `(${sampleFarmIds.join(',')})`);

  const err =
    delJobs.error ??
    balersRes.error ??
    farmsRes.error ??
    buyerRes.error ??
    depotRes.error ??
    stateRes.error;
  return err ? { ok: false, error: err.message } : { ok: true };
}

export async function addFarmToSupabase(farm: Farm): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase not configured in .env.' };
  }
  const { error } = await supabase.from('farms').upsert({
    id: farm.id,
    name: farm.name,
    village: farm.village,
    x: farm.x,
    y: farm.y,
    acres: farm.acres,
    harvest_date: farm.harvestDate,
    deadline: farm.deadline,
    booked_order: farm.bookedOrder,
    status: farm.status,
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function updateBuyerInSupabase(buyer: Buyer): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase not configured in .env.' };
  }
  const { error } = await supabase.from('buyers').upsert({
    id: buyer.id,
    name: buyer.name,
    x: buyer.x,
    y: buyer.y,
    daily_capacity_t: buyer.dailyCapacityT,
    price_per_t: buyer.pricePerT,
    updated_at: new Date().toISOString(),
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}
