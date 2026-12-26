export type FarmStatus =
  | 'Booked'
  | 'Scheduled'
  | 'Baling'
  | 'Baled'
  | 'Delivered'
  | 'Missed';

export type PlanMode = 'our-plan' | 'booking-order';

export interface Point {
  x: number;
  y: number;
}

export interface Farm extends Point {
  id: string;
  name: string;
  village: string;
  acres: number;
  harvestDate: string; // YYYY-MM-DD
  deadline: string; // YYYY-MM-DD
  bookedOrder: number;
  status: FarmStatus;
}

export interface Baler extends Point {
  id: string;
  name: string;
  working: boolean;
}

export interface Buyer extends Point {
  id: string;
  name: string;
  dailyCapacityT: number;
  pricePerT: number;
}

export interface Depot extends Point {
  id: string;
  name: string;
  storedT: number;
}

export interface Job {
  farmId: string;
  balerId: string | null;
  date: string | null; // YYYY-MM-DD
  status: FarmStatus;
  reason: string | null;
  atRisk: boolean;
  tonnes: number;
  distanceKm: number;
}

export interface TruckLoadSegment {
  farmId: string;
  farmName: string;
  village: string;
  tonnes: number;
}

export interface TruckLoad {
  id: string;
  date: string;
  segments: TruckLoadSegment[];
  totalTonnes: number;
  destination: 'buyer' | 'depot';
  distanceKm: number;
}

export interface DailyDispatchSummary {
  date: string;
  baledTonnes: number;
  toBuyerTonnes: number;
  toDepotTonnes: number;
  loads: TruckLoad[];
  truckKm: number;
}

export interface PlanSummary {
  mode: PlanMode;
  jobs: Job[];
  loads: TruckLoad[];
  dailyDispatch: DailyDispatchSummary[];
  missedCount: number;
  totalToCollectT: number;
  scheduledCollectT: number;
  totalDepotT: number;
  totalTruckKm: number;
}

export interface ReplanFarmChange {
  farmId: string;
  farmName: string;
  village: string;
  deadline: string;
  oldDate: string | null;
  oldBalerId: string | null;
  newDate: string | null;
  newBalerId: string | null;
  newStatus: FarmStatus;
  reason: string | null;
  atRisk: boolean;
  changeType: 'moved' | 'unchanged' | 'missed';
}

export interface ReplanResult {
  brokenBalerIds: string[];
  brokenOnDate: string;
  previousPlan: PlanSummary;
  newPlan: PlanSummary;
  changes: ReplanFarmChange[];
  movedCount: number;
  unchangedCount: number;
  missedCount: number;
}

export interface PlannerInput {
  farms: Farm[];
  balers: Baler[];
  buyer: Buyer;
  depot: Depot;
  mode: PlanMode;
  today?: string;
  tonnesPerAcre?: number;
  completedJobs?: Job[];
}

export interface MoneyBreakdown {
  tonnes: number;
  buyerPayment: number;
  balingCost: number;
  transportCost: number;
  farmerNet: number;
}
