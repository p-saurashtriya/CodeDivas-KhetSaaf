import { AlertTriangle, CheckCircle2, Play, Scale, Truck, Warehouse } from 'lucide-react';
import { useState } from 'react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { COPY, type Lang } from '../i18n/translations';
import { SAMPLE_RATES } from '../planner/sampleData';
import { calculateMoney, formatShortDate } from '../planner/scheduler';
import type { Buyer, Depot, Farm, PlanSummary } from '../planner/types';

interface BuyerReceivingViewProps {
  lang?: Lang;
  buyer: Buyer;
  depot: Depot;
  farms: Farm[];
  today: string;
  tonnesPerAcre: number;
  plan: PlanSummary | null;
  confirmedWeights: Record<string, number>;
  onUpdateBuyer: (dailyCapacityT: number, pricePerT: number) => void;
  onConfirmLoadWeight: (loadId: string, measuredTonnes: number) => void;
  onRunPlan: () => void;
}

function formatINR(amount: number): string {
  const abs = Math.abs(Math.round(amount)).toLocaleString('en-IN');
  return amount < 0 ? `-₹${abs}` : `₹${abs}`;
}

export function BuyerReceivingView({
  lang = 'en',
  buyer,
  depot,
  farms,
  today,
  tonnesPerAcre,
  plan,
  confirmedWeights,
  onUpdateBuyer,
  onConfirmLoadWeight,
  onRunPlan,
}: BuyerReceivingViewProps) {
  const t = COPY[lang].buyer;
  const [capacityInput, setCapacityInput] = useState(String(buyer.dailyCapacityT));
  const [priceInput, setPriceInput] = useState(String(buyer.pricePerT));
  const [draftWeights, setDraftWeights] = useState<Record<string, string>>({});
  const [weightErrors, setWeightErrors] = useState<Record<string, string>>({});
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [costAcres, setCostAcres] = useState('7');

  const handleApplySettings = () => {
    const cap = Number(capacityInput);
    const price = Number(priceInput);
    if (Number.isNaN(cap) || cap < 0) {
      setSettingsError('Daily capacity must be 0 or more tonnes.');
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      setSettingsError('Price per tonne must be 0 or more.');
      return;
    }
    setSettingsError(null);
    onUpdateBuyer(cap, price);
  };

  const dailyDispatch = plan?.dailyDispatch ?? [];
  const todayDispatch = dailyDispatch.find((d) => d.date === today) ?? dailyDispatch[0] ?? null;
  const buyerLoads = plan ? plan.loads.filter((l) => l.destination === 'buyer') : [];
  const depotLoads = plan ? plan.loads.filter((l) => l.destination === 'depot') : [];
  const totalDepotT = plan ? plan.totalDepotT : depot.storedT;

  const parsedCostAcres = Math.max(0, Number(costAcres) || 0);
  const costPreview = calculateMoney(parsedCostAcres, tonnesPerAcre, {
    buyerPerT: buyer.pricePerT,
    balingPerT: SAMPLE_RATES.balingPerT,
    transportPerT: SAMPLE_RATES.transportPerT,
  });

  const handleConfirm = (loadId: string, plannedTonnes: number) => {
    const raw = draftWeights[loadId] ?? String(plannedTonnes);
    const val = Number(raw);
    if (!raw.trim() || Number.isNaN(val) || val <= 0 || val > 10) {
      setWeightErrors((prev) => ({
        ...prev,
        [loadId]: 'Enter a measured weight between 0.1 and 10 t.',
      }));
      return;
    }
    setWeightErrors((prev) => {
      const next = { ...prev };
      delete next[loadId];
      return next;
    });
    onConfirmLoadWeight(loadId, Math.round(val * 10) / 10);
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 pt-5 pb-12">
      <div>
        <h1 className="font-headline text-3xl font-bold text-primary">
          {t.title}
        </h1>
        <p className="text-sm text-on-surface-variant">
          Set daily capacity and price per tonne. Loads above daily capacity go to the village depot.
        </p>
      </div>

      {/* Buyer capacity & price controls */}
      <section
        aria-label="Buyer daily capacity and price"
        className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface-card p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-on-surface">{t.dailyCapacity}</span>
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={capacityInput}
              onChange={(e) => setCapacityInput(e.target.value)}
              className="min-h-[48px] w-full rounded-control border border-outline-variant bg-surface-card px-3 text-base tabular-nums text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-on-surface">{t.pricePerT}</span>
            <input
              type="number"
              min="0"
              step="50"
              inputMode="numeric"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              className="min-h-[48px] w-full rounded-control border border-outline-variant bg-surface-card px-3 text-base tabular-nums text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>

          <button
            type="button"
            onClick={handleApplySettings}
            className="btn-press inline-flex min-h-[48px] w-full items-center justify-center rounded-control bg-primary px-5 text-base font-bold text-on-primary hover:bg-primary/90"
          >
            {t.updateTerms}
          </button>
        </div>

        {settingsError && (
          <p role="alert" className="text-sm font-bold text-error">
            {settingsError}
          </p>
        )}
      </section>

      {!plan ? (
        <section className="flex flex-col items-start gap-3 rounded-card border border-warning/50 bg-warning-container p-5 text-on-warning-container">
          <h2 className="font-headline text-2xl font-bold">Plan not run yet</h2>
          <p className="text-sm">Run the planner to split baled straw into 10 t truck loads.</p>
          <button
            type="button"
            onClick={onRunPlan}
            className="btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-primary px-5 text-sm font-bold text-on-primary"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Run plan</span>
          </button>
        </section>
      ) : (
        <>
          {/* Summary cards: Today's split & Village depot */}
          <section aria-label="Dispatch summary" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex flex-col justify-between gap-1 rounded-card border border-outline-variant bg-surface-card p-4">
              <span className="text-sm font-bold text-on-surface-variant">
                {todayDispatch ? `${formatShortDate(todayDispatch.date)} to buyer` : 'To buyer'}
              </span>
              <span
                data-testid="buyer-day-tonnes"
                className="font-headline text-3xl font-bold text-primary"
              >
                <AnimatedCounter value={todayDispatch?.toBuyerTonnes ?? 0} suffix=" t" />
              </span>
              <span className="text-sm text-on-surface-variant">
                Capacity: {buyer.dailyCapacityT} t/day
              </span>
            </div>

            <div
              className={`flex flex-col justify-between gap-1 rounded-card border p-4 ${
                totalDepotT > 0
                  ? 'border-warning bg-warning-container text-on-warning-container'
                  : 'border-outline-variant bg-surface-card text-on-surface'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                <Warehouse className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.depotOverflow}</span>
              </span>
              <span data-testid="depot-tonnes" className="font-headline text-3xl font-bold">
                <AnimatedCounter value={totalDepotT} suffix=" t" />
              </span>
              <span className="text-sm">
                {todayDispatch && todayDispatch.toDepotTonnes > 0
                  ? `Buyer full on ${formatShortDate(todayDispatch.date)}: ${todayDispatch.toDepotTonnes} t sent to depot`
                  : 'All loads fit within buyer capacity'}
              </span>
            </div>

            <div className="flex flex-col justify-between gap-1 rounded-card border border-outline-variant bg-surface-card p-4">
              <span className="text-sm font-bold text-on-surface-variant">Truck travel (all days)</span>
              <span className="font-headline text-3xl font-bold text-primary">
                <AnimatedCounter value={plan.totalTruckKm} decimals={1} suffix=" km" />
              </span>
              <span className="text-sm text-on-surface-variant">
                {plan.loads.length} truck loads (≤ 10 t each)
              </span>
            </div>
          </section>

          {totalDepotT > 0 && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-card border border-warning bg-warning-container p-4 text-sm font-bold text-on-warning-container"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                Buyer full on busy days — {totalDepotT} t routed to the village depot ({depot.name} at{' '}
                {depot.x}, {depot.y} km).
              </span>
            </div>
          )}

          {/* Incoming loads to Buyer */}
          <section aria-label="Incoming truck loads to buyer" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-2xl font-bold text-on-surface">
                {t.incomingLoads} ({buyerLoads.length})
              </h2>
              <span className="rounded-full border border-outline-variant bg-surface-card px-2.5 py-1 text-sm font-bold text-on-surface">
                Demo only
              </span>
            </div>

            {buyerLoads.length === 0 ? (
              <p className="rounded-card border border-dashed border-outline bg-surface-card p-5 text-sm text-on-surface-variant">
                No loads going to the buyer (daily capacity is 0 t or no farms scheduled).
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {buyerLoads.map((load) => {
                  const confirmed = confirmedWeights[load.id];
                  const weightValue = draftWeights[load.id] ?? String(confirmed ?? load.totalTonnes);
                  const amount = (confirmed ?? load.totalTonnes) * buyer.pricePerT;

                  return (
                    <article
                      key={load.id}
                      data-testid={`buyer-load-${load.id}`}
                      className="flex flex-col gap-3 rounded-card border border-outline-variant bg-surface-card p-4"
                    >
                      <header className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="inline-flex items-center gap-1.5 font-headline text-xl font-bold text-on-surface">
                            <Truck className="h-5 w-5 text-primary" aria-hidden="true" />
                            <span>
                              {load.id} · {formatShortDate(load.date)}
                            </span>
                          </h3>
                          <p className="text-sm text-on-surface-variant">
                            {load.segments.map((s) => `${s.farmName} (${s.tonnes} t)`).join(' + ')}
                          </p>
                        </div>
                        {confirmed !== undefined ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-primary bg-lime px-2.5 py-1 text-sm font-bold text-primary whitespace-nowrap">
                            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Confirmed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning-container px-2.5 py-1 text-sm font-bold text-on-warning-container whitespace-nowrap">
                            <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>At gate</span>
                          </span>
                        )}
                      </header>

                      <div className="flex items-center justify-between gap-2 border-t border-surface-container pt-2.5 text-sm">
                        <span className="tabular-nums text-on-surface-variant">
                          Planned: {load.totalTonnes} t · {load.distanceKm} km
                        </span>
                        <span className="font-bold text-primary tabular-nums">
                          {formatINR(amount)} (Demo only)
                        </span>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                        <label className="flex flex-1 flex-col gap-1 text-sm font-bold text-on-surface">
                          <span>Measured weight (t, max 10)</span>
                          <input
                            type="number"
                            step="0.1"
                            min="0.1"
                            max="10"
                            inputMode="decimal"
                            value={weightValue}
                            onChange={(e) =>
                              setDraftWeights((prev) => ({ ...prev, [load.id]: e.target.value }))
                            }
                            className="min-h-[48px] w-full rounded-control border border-outline-variant bg-surface-card px-3 text-base tabular-nums text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleConfirm(load.id, load.totalTonnes)}
                          className="btn-press inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-control bg-primary px-4 text-sm font-bold text-on-primary hover:bg-primary/90"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{t.confirmWeight}</span>
                        </button>
                      </div>

                      {weightErrors[load.id] && (
                        <p role="alert" className="text-sm font-bold text-error">
                          {weightErrors[load.id]}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Village depot loads */}
          {depotLoads.length > 0 && (
            <section aria-label="Village depot loads" className="flex flex-col gap-3">
              <h2 className="font-headline text-2xl font-bold text-on-surface">
                Sent to village depot ({depotLoads.length})
              </h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {depotLoads.map((load) => (
                  <article
                    key={load.id}
                    className="flex flex-col gap-2 rounded-card border border-warning bg-warning-container/45 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-xl font-bold text-on-surface">
                        {load.id} · {formatShortDate(load.date)}
                      </span>
                      <span className="font-bold tabular-nums text-on-warning-container">
                        {load.totalTonnes} t
                      </span>
                    </div>
                    <p className="text-sm text-on-surface-variant">
                      {load.segments.map((s) => `${s.farmName} (${s.tonnes} t)`).join(' + ')} ·{' '}
                      {load.distanceKm} km to depot
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Farmer cost & earnings screen (PRD §10) */}
      <section
        aria-label="Farmer cost breakdown"
        className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-2xl font-bold text-primary">
              Sample farmer cost &amp; earnings
            </h2>
            <p className="text-sm text-on-surface-variant">
              Buyer ₹{buyer.pricePerT}/t − Baling ₹{SAMPLE_RATES.balingPerT}/t − Transport ₹
              {SAMPLE_RATES.transportPerT}/t (shows negative results if price drops below costs)
            </p>
          </div>
          <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-1 text-sm font-bold text-on-surface">
            Demo only
          </span>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-bold text-on-surface">
            <span>Field size (acres)</span>
            <input
              type="number"
              min="0"
              step="1"
              inputMode="decimal"
              value={costAcres}
              onChange={(e) => setCostAcres(e.target.value)}
              className="min-h-[48px] w-36 rounded-control border border-outline-variant bg-surface-card px-3 text-base tabular-nums text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
          <span className="pb-2 text-sm font-bold text-on-surface-variant tabular-nums">
            = {costPreview.tonnes} t straw ({farms.length} farms currently tracked)
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-3 border-t border-surface-container pt-3 sm:grid-cols-4">
          <div>
            <dt className="text-sm text-on-surface-variant">Buyer pays</dt>
            <dd className="font-headline text-xl font-bold tabular-nums text-on-surface">
              {formatINR(costPreview.buyerPayment)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-on-surface-variant">Baling</dt>
            <dd className="font-headline text-xl font-bold tabular-nums text-on-surface">
              {formatINR(costPreview.balingCost)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-on-surface-variant">Transport</dt>
            <dd className="font-headline text-xl font-bold tabular-nums text-on-surface">
              {formatINR(costPreview.transportCost)}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-bold text-on-surface">Net to farmer</dt>
            <dd
              data-testid="cost-screen-net"
              className={`font-headline text-2xl font-bold tabular-nums ${
                costPreview.farmerNet < 0 ? 'text-error' : 'text-primary'
              }`}
            >
              {formatINR(costPreview.farmerNet)}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
