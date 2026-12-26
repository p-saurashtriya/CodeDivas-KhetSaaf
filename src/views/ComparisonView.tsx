import { ArrowLeft, Check, CheckCircle2, XCircle } from 'lucide-react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { StatusBadge } from '../components/StatusBadge';
import { formatShortDate } from '../planner/scheduler';
import type { Farm, PlanSummary } from '../planner/types';

interface ComparisonViewProps {
  farms: Farm[];
  bookingPlan: PlanSummary;
  ourPlan: PlanSummary;
  onUseOurPlan: () => void;
  onBack: () => void;
}

export function ComparisonView({
  farms,
  bookingPlan,
  ourPlan,
  onUseOurPlan,
  onBack,
}: ComparisonViewProps) {
  const bookingByFarm = new Map(bookingPlan.jobs.map((j) => [j.farmId, j]));
  const ourByFarm = new Map(ourPlan.jobs.map((j) => [j.farmId, j]));
  const missedDiff = bookingPlan.missedCount - ourPlan.missedCount;
  const kmDiff = Math.round((bookingPlan.totalTruckKm - ourPlan.totalTruckKm) * 10) / 10;

  const sortedFarms = farms
    .slice()
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.bookedOrder - b.bookedOrder);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 pt-5 pb-28">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Officer dashboard"
          className="btn-press inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-control border border-outline-variant bg-surface-card text-on-surface hover:bg-surface-low"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h1 className="font-headline text-3xl font-bold text-primary">
            Booking order vs Our plan
          </h1>
          <p className="text-sm text-on-surface-variant">
            Calculated side-by-side from the same farms, working balers, and buyer capacity
          </p>
        </div>
      </div>

      {/* Side-by-side summary */}
      <section aria-label="Comparison summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <article className="flex flex-col gap-3 rounded-card border border-outline-variant bg-surface-card p-4 sm:p-5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-2xl font-bold text-on-surface">Booking order</h2>
            {bookingPlan.missedCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-error bg-error-container px-2.5 py-1 text-sm font-bold text-on-error-container whitespace-nowrap">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{bookingPlan.missedCount} missed</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-lime px-2.5 py-1 text-sm font-bold text-primary whitespace-nowrap">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>0 missed</span>
              </span>
            )}
          </header>

          <dl className="grid grid-cols-3 gap-2 border-t border-surface-container pt-3 text-sm">
            <div>
              <dt className="font-bold text-on-surface-variant">Missed</dt>
              <dd
                data-testid="compare-booking-missed"
                className={`font-headline text-3xl font-bold ${
                  bookingPlan.missedCount > 0 ? 'text-error' : 'text-primary'
                }`}
              >
                <AnimatedCounter value={bookingPlan.missedCount} />
              </dd>
            </div>
            <div>
              <dt className="font-bold text-on-surface-variant">Scheduled</dt>
              <dd className="font-headline text-2xl font-bold text-primary sm:text-3xl">
                <AnimatedCounter value={bookingPlan.scheduledCollectT} suffix=" t" />
              </dd>
            </div>
            <div>
              <dt className="font-bold text-on-surface-variant">Truck km</dt>
              <dd className="font-headline text-2xl font-bold text-primary sm:text-3xl">
                <AnimatedCounter value={bookingPlan.totalTruckKm} decimals={1} />
              </dd>
            </div>
          </dl>
        </article>

        <article className="flex flex-col gap-3 rounded-card border-2 border-primary bg-lime/45 p-4 sm:p-5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-2xl font-bold text-primary">Our plan</h2>
            {ourPlan.missedCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-error bg-error-container px-2.5 py-1 text-sm font-bold text-on-error-container whitespace-nowrap">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{ourPlan.missedCount} missed</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-primary bg-surface-card px-2.5 py-1 text-sm font-bold text-primary whitespace-nowrap">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>0 missed</span>
              </span>
            )}
          </header>

          <dl className="grid grid-cols-3 gap-2 border-t border-primary/20 pt-3 text-sm">
            <div>
              <dt className="font-bold text-on-surface">Missed</dt>
              <dd
                data-testid="compare-our-missed"
                className={`font-headline text-3xl font-bold ${
                  ourPlan.missedCount > 0 ? 'text-error' : 'text-primary'
                }`}
              >
                <AnimatedCounter value={ourPlan.missedCount} />
              </dd>
            </div>
            <div>
              <dt className="font-bold text-on-surface">Scheduled</dt>
              <dd className="font-headline text-2xl font-bold text-primary sm:text-3xl">
                <AnimatedCounter value={ourPlan.scheduledCollectT} suffix=" t" />
              </dd>
            </div>
            <div>
              <dt className="font-bold text-on-surface">Truck km</dt>
              <dd className="font-headline text-2xl font-bold text-primary sm:text-3xl">
                <AnimatedCounter value={ourPlan.totalTruckKm} decimals={1} />
              </dd>
            </div>
          </dl>
        </article>
      </section>

      <section
        aria-label="Key difference"
        className="rounded-card border border-outline-variant bg-surface-low px-4 py-3 text-sm font-bold text-on-surface"
      >
        {missedDiff > 0
          ? `Our plan clears ${missedDiff} more ${missedDiff === 1 ? 'farm' : 'farms'} before the sowing deadline than booking order.`
          : missedDiff < 0
            ? `Booking order clears ${Math.abs(missedDiff)} more ${Math.abs(missedDiff) === 1 ? 'farm' : 'farms'} in this override.`
            : 'Both plans have the same number of missed farms right now.'}{' '}
        {kmDiff > 0
          ? `Calculated truck travel is ${kmDiff.toFixed(1)} km shorter under Our plan.`
          : kmDiff < 0
            ? `Calculated truck travel is ${Math.abs(kmDiff).toFixed(1)} km longer under Our plan because more farms are collected.`
            : 'Calculated truck travel is equal.'}
      </section>

      {/* Farm-by-farm comparison (responsive cards, zero horizontal scroll at 360px) */}
      <section aria-label="Farm-by-farm comparison" className="flex flex-col gap-3">
        <h2 className="font-headline text-2xl font-bold text-on-surface">Farm-by-farm</h2>
        <div className="flex flex-col gap-3">
          {sortedFarms.map((farm) => {
            const bJob = bookingByFarm.get(farm.id);
            const oJob = ourByFarm.get(farm.id);
            const saved = bJob?.status === 'Missed' && oJob?.status !== 'Missed';

            return (
              <article
                key={farm.id}
                className={`flex flex-col gap-3 rounded-card border bg-surface-card p-4 ${
                  saved ? 'border-primary' : 'border-outline-variant'
                }`}
              >
                <header className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-headline text-xl font-bold text-on-surface">{farm.name}</h3>
                    <p className="text-sm text-on-surface-variant">
                      {farm.village} · #{farm.bookedOrder} booked · Deadline: {formatShortDate(farm.deadline)}
                    </p>
                  </div>
                  {saved && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-primary bg-lime px-2.5 py-1 text-sm font-bold text-primary whitespace-nowrap">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Cleared in Our plan</span>
                    </span>
                  )}
                </header>

                <div className="grid grid-cols-1 gap-2.5 border-t border-surface-container pt-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5 rounded-control border border-outline-variant bg-surface p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-on-surface-variant">Booking order</span>
                      {bJob && <StatusBadge status={bJob.status} atRisk={bJob.atRisk} />}
                    </div>
                    <p className="text-sm font-bold text-on-surface tabular-nums">
                      {bJob?.date
                        ? `${formatShortDate(bJob.date)} · Baler ${bJob.balerId}`
                        : 'Not scheduled'}
                    </p>
                    {bJob?.status === 'Missed' && bJob.reason && (
                      <p className="text-sm text-error">{bJob.reason}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5 rounded-control border border-primary/40 bg-lime/35 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-primary">Our plan</span>
                      {oJob && <StatusBadge status={oJob.status} atRisk={oJob.atRisk} />}
                    </div>
                    <p className="text-sm font-bold text-primary tabular-nums">
                      {oJob?.date
                        ? `${formatShortDate(oJob.date)} · Baler ${oJob.balerId}`
                        : 'Not scheduled'}
                    </p>
                    {oJob?.status === 'Missed' && oJob.reason && (
                      <p className="text-sm text-error">{oJob.reason}</p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <footer className="sticky bottom-0 z-20 -mx-4 border-t border-outline-variant bg-surface px-4 py-3">
        <button
          type="button"
          onClick={onUseOurPlan}
          className="btn-press inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-control bg-primary px-6 py-3 text-base font-bold text-on-primary hover:bg-primary/90"
        >
          <Check className="h-5 w-5" aria-hidden="true" />
          <span>Use Our plan on dashboard</span>
        </button>
      </footer>
    </main>
  );
}
