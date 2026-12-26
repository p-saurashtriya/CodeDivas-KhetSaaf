import type { Baler, Buyer, Depot, Farm } from './types';

export const SAMPLE_TODAY = '2026-11-04';
export const SAMPLE_TONNES_PER_ACRE = 2;
export const TRUCK_CAPACITY_T = 10;

export const SAMPLE_RATES = {
  buyerPerT: 1800,
  balingPerT: 1000,
  transportPerT: 500,
} as const;

export const SAMPLE_BALERS: Baler[] = [
  { id: 'A', name: 'Baler A', x: 0, y: 0, working: true },
  { id: 'B', name: 'Baler B', x: 0, y: 0, working: true },
];

export const SAMPLE_BUYER: Buyer = {
  id: 'buyer-1',
  name: 'Buyer',
  x: 10,
  y: 5,
  dailyCapacityT: 30,
  pricePerT: SAMPLE_RATES.buyerPerT,
};

export const SAMPLE_DEPOT: Depot = {
  id: 'depot-1',
  name: 'Village depot',
  x: 3,
  y: 3,
  storedT: 0,
};

export const SAMPLE_FARMS: Farm[] = [
  {
    id: 'farm-sukhwinder',
    name: 'Sukhwinder Gill',
    village: 'Dyalpur',
    x: 6,
    y: 4,
    acres: 10,
    harvestDate: '2026-11-03',
    deadline: '2026-11-08',
    bookedOrder: 1,
    status: 'Booked',
  },
  {
    id: 'farm-manjit',
    name: 'Manjit Sandhu',
    village: 'Kishanpura',
    x: 2,
    y: 3,
    acres: 5,
    harvestDate: '2026-11-03',
    deadline: '2026-11-09',
    bookedOrder: 2,
    status: 'Booked',
  },
  {
    id: 'farm-gurmeet',
    name: 'Gurmeet Kaur',
    village: 'Kotli',
    x: 4,
    y: 7,
    acres: 6,
    harvestDate: '2026-11-03',
    deadline: '2026-11-07',
    bookedOrder: 3,
    status: 'Booked',
  },
  {
    id: 'farm-harpreet',
    name: 'Harpreet Singh',
    village: 'Kishanpura',
    x: 2,
    y: 2,
    acres: 8,
    harvestDate: '2026-11-03',
    deadline: '2026-11-04',
    bookedOrder: 4,
    status: 'Booked',
  },
];

export function cloneSampleData() {
  return {
    farms: SAMPLE_FARMS.map((f) => ({ ...f })),
    balers: SAMPLE_BALERS.map((b) => ({ ...b })),
    buyer: { ...SAMPLE_BUYER },
    depot: { ...SAMPLE_DEPOT },
    today: SAMPLE_TODAY,
    tonnesPerAcre: SAMPLE_TONNES_PER_ACRE,
  };
}
