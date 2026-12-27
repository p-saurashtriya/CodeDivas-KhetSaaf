import { useAutoAnimate } from '@formkit/auto-animate/react';
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  GitCompare,
  Play,
  RotateCcw,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { FarmCard } from '../components/FarmCard';
import { COPY, type Lang } from '../i18n/translations';
import { formatShortDate } from '../planner/scheduler';
import type { Baler, Farm, PlanMode, PlanSummary } from '../planner/types';

interface OfficerDashboardViewProps {
  lang?: Lang;
  farms: Farm[];
  balers: Baler[];
  today: string;
  tonnesPerAcre: number;
  mode: PlanMode;
  plan: PlanSummary | null;
  approved: boolean;
  isLoading?: boolean;
  dataNotice?: string | null;
  dataNoticeIsError?: boolean;
  onDismissNotice?: () => void;
  overrideWarningsByFarm: Record<string, string[]>;
  onChangeMode: (mode: PlanMode) => void;
  onRunPlan: () => void;
  onApprove: () => void;
  onOpenBreakBaler: () => void;
  onOpenBookForFarmer: () => void;
  onOpenComparison?: () => void;
  onOverrideFarm: (farmId: string, newDate: string, newBalerId: string) => void;
  onResetSampleData: () => void;
}

export function OfficerDashboardView({
  lang = 'en',
  farms,
  balers,
  today,
  tonnesPerAcre,
  mode,
  plan,
  approved,
  isLoading = false,
  dataNotice,
  dataNoticeIsError = false,
  onDismissNotice,
  overrideWarningsByFarm,
  onChangeMode,
  onRunPlan,
  onApprove,
  onOpenBreakBaler,
  onOpenBookForFarmer,
  onOpenComparison,
  onOverrideFarm,
  onResetSampleData,
}: OfficerDashboardViewProps) {
  const t = COPY[lang].officer;
  const [listRef] = useAutoAnimate<HTMLDivElement>({ duration: 320 });
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [showDemoHint, setShowDemoHint] = useState(true);

  const workingBalers = balers.filter((b) => b.working);
  const allBalersBroken = balers.length > 0 && workingBalers.length === 0;
  const totalAcresTonnes = farms.reduce((sum, f) => sum + f.acres * tonnesPerAcre, 0);

  const missedCount = plan ? plan.missedCount : 0;
  const toCollectT = plan ? plan.totalToCollectT : totalAcresTonnes;
  const truckKm = plan ? plan.totalTruckKm : 0;

  const jobByFarm = new Map((plan?.jobs ?? []).map((j) => [j.farmId, j]));

  // Order farms according to the plan when run, otherwise bookedOrder.
  const orderedFarms = plan
    ? plan.jobs
        .map((j) => farms.find((f) => f.id === j.farmId))
        .filter((f): f is Farm => Boolean(f))
    : farms.slice().sort((a, b) => a.bookedOrder - b.bookedOrder);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 pt-5 pb-28">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-headline text-3xl font-bold text-primary">{t.title}</h1>
          <p className="text-sm text-on-surface-variant">
            Today: {formatShortDate(today)} · {workingBalers.length} of {balers.length} balers working (
            {balers.map((b) => `${b.name}${b.working ? '' : ' broken'}`).join(', ')})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {approved && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary bg-lime px-3 py-1 text-sm font-bold text-primary">
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{t.planApproved}</span>
            </span>
          )}
          {confirmingReset ? (
            <div className="flex flex-wrap items-center gap-2 rounded-control border border-error bg-error-container px-3 py-1.5">
              <span className="text-sm font-bold text-on-error-container">
                {t.confirmResetPrompt}
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmingReset(false);
                  onResetSampleData();
                }}
                className="btn-press inline-flex min-h-[48px] items-center rounded-control bg-error px-3 text-sm font-bold text-on-primary"
              >
                {t.confirmReset}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="btn-press inline-flex min-h-[48px] items-center rounded-control border border-outline-variant bg-surface-card px-3 text-sm font-bold text-on-surface"
              >
                {t.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="btn-press inline-flex min-h-[48px] items-center gap-1.5 rounded-control border border-outline-variant bg-surface-card px-3 text-sm font-bold text-on-surface hover:bg-surface-low"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.resetSample}</span>
            </button>
          )}
        </div>
      </div>

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-control border border-outline-variant bg-surface-low px-4 py-3 text-sm font-bold text-on-surface"
        >
          Loading saved plan from Supabase…
        </div>
      )}

      {dataNotice && (
        <div
          role={dataNoticeIsError ? 'alert' : 'status'}
          aria-live="polite"
          className={`flex items-center justify-between gap-3 rounded-control border px-4 py-3 text-sm ${
            dataNoticeIsError
              ? 'border-error bg-error-container font-bold text-on-error-container'
              : 'border-outline-variant bg-surface-low text-on-surface'
          }`}
        >
          <span>{dataNotice}</span>
          {onDismissNotice && (
            <button
              type="button"
              onClick={onDismissNotice}
              className="btn-press inline-flex min-h-[48px] shrink-0 items-center rounded-control border border-current/30 px-3 text-sm font-bold"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {allBalersBroken && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-card border border-error bg-error-container p-4 text-sm font-bold text-on-error-container"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>All balers are broken. Every pending farm is marked Missed until a baler works again.</span>
        </div>
      )}

      {showDemoHint && (
        <section
          aria-label="Demo steps"
          data-testid="demo-hint"
          className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-primary/25 bg-lime/35 px-4 py-3 text-sm text-on-surface"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-primary">
              {lang === 'hi' ? 'डेमो:' : 'Try:'}
            </span>
            <span className="rounded-full bg-surface-card px-2.5 py-1 font-bold text-primary">
              1. {t.runPlan}
            </span>
            <span className="rounded-full bg-surface-card px-2.5 py-1 font-bold text-primary">
              2. {t.breakBaler}
            </span>
            <span className="rounded-full bg-surface-card px-2.5 py-1 font-bold text-primary">
              3. {COPY[lang].replan.applyPlan}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowDemoHint(false)}
            aria-label={lang === 'hi' ? 'संकेत बंद करें' : 'Dismiss demo hint'}
            className="btn-press inline-flex min-h-[48px] items-center gap-1 rounded-control border border-outline-variant bg-surface-card px-3 text-sm font-bold text-on-surface hover:bg-surface-low"
          >
            <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{lang === 'hi' ? 'बंद करें' : 'Dismiss'}</span>
          </button>
        </section>
      )}

      {/* Big metrics (calculated, never hardcoded) */}
      <section aria-label="Plan metrics" className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="flex flex-col justify-between gap-1 rounded-card border border-outline-variant bg-surface-card p-3 sm:p-5">
          <span className="text-sm font-bold leading-snug text-on-surface-variant">{t.missedFarms}</span>
          <span
            data-testid="metric-missed"
            className={`font-headline text-2xl font-bold sm:text-4xl ${
              missedCount > 0 ? 'text-error' : 'text-primary'
            }`}
          >
            <AnimatedCounter value={missedCount} />
          </span>
        </div>

        <div className="flex flex-col justify-between gap-1 rounded-card border border-outline-variant bg-surface-card p-3 sm:p-5">
          <span className="text-sm font-bold leading-snug text-on-surface-variant">{t.toCollect}</span>
          <span
            data-testid="metric-tonnes"
            className="font-headline text-2xl font-bold text-primary sm:text-4xl"
          >
            <AnimatedCounter value={toCollectT} suffix=" t" />
          </span>
        </div>

        <div className="flex flex-col justify-between gap-1 rounded-card border border-outline-variant bg-surface-card p-3 sm:p-5">
          <span className="text-sm font-bold leading-snug text-on-surface-variant">{t.truckKm}</span>
          <span
            data-testid="metric-km"
            className="font-headline text-2xl font-bold text-primary sm:text-4xl"
          >
            {plan ? <AnimatedCounter value={truckKm} decimals={1} suffix=" km" /> : '—'}
          </span>
        </div>
      </section>

      {/* Toggle: Booking order / Our plan */}
      <section aria-label="Schedule mode" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Booking order or Our plan"
          className="grid w-full grid-cols-2 gap-1 rounded-control border border-outline-variant bg-surface-container p-1 sm:max-w-md"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'booking-order'}
            onClick={() => onChangeMode('booking-order')}
            className={`btn-press flex min-h-[48px] items-center justify-center rounded-lg px-3 text-sm font-bold ${
              mode === 'booking-order'
                ? 'bg-primary text-on-primary'
                : 'bg-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t.bookingOrder}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'our-plan'}
            onClick={() => onChangeMode('our-plan')}
            className={`btn-press flex min-h-[48px] items-center justify-center rounded-lg px-3 text-sm font-bold ${
              mode === 'our-plan'
                ? 'bg-primary text-on-primary'
                : 'bg-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t.ourPlan}
          </button>
        </div>

        {onOpenComparison && (
          <button
            type="button"
            onClick={onOpenComparison}
            className="btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-primary bg-surface-card px-4 text-sm font-bold text-primary hover:bg-lime/40"
          >
            <GitCompare className="h-4 w-4" aria-hidden="true" />
            <span>{t.compareBoth}</span>
          </button>
        )}
      </section>

      {/* Action buttons */}
      <section aria-label="Officer actions" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <button
          type="button"
          onClick={onRunPlan}
          className="btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary/90"
        >
          <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.runPlan}</span>
        </button>

        <button
          type="button"
          onClick={onApprove}
          disabled={!plan}
          className="btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-lime px-4 py-2 text-sm font-bold text-on-lime disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.approve}</span>
        </button>

        <button
          type="button"
          onClick={onOpenBreakBaler}
          className="btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-error bg-error-container px-4 py-2 text-sm font-bold text-on-error-container"
        >
          <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.breakBaler}</span>
        </button>

        <button
          type="button"
          onClick={onOpenBookForFarmer}
          className="btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-outline-variant bg-surface-card px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-low"
        >
          <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.bookForFarmer}</span>
        </button>
      </section>

      {/* States: No farms / Plan not run / Farm list */}
      {farms.length === 0 ? (
        <section className="flex flex-col items-center gap-3 rounded-card border border-dashed border-outline bg-surface-card p-8 text-center">
          <h2 className="font-headline text-2xl font-bold text-on-surface">No farms yet</h2>
          <p className="text-base text-on-surface-variant">
            Book a pickup for a farmer or load the sample data to run a plan.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onOpenBookForFarmer}
              className="btn-press inline-flex min-h-[48px] items-center justify-center rounded-control bg-primary px-5 text-sm font-bold text-on-primary"
            >
              Book for farmer
            </button>
            <button
              type="button"
              onClick={onResetSampleData}
              className="btn-press inline-flex min-h-[48px] items-center justify-center rounded-control border border-outline-variant bg-surface-low px-5 text-sm font-bold text-on-surface"
            >
              Load sample farms
            </button>
          </div>
        </section>
      ) : (
        <section aria-label="Farm cards" className="flex flex-col gap-3">
          {!plan && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-warning/50 bg-warning-container p-4 text-sm font-bold text-on-warning-container"
            >
              <span>{t.planNotRun}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-2xl font-bold text-on-surface">
              {mode === 'our-plan' ? t.ourPlan : t.bookingOrder} ({orderedFarms.length})
            </h2>
            <span className="text-sm text-on-surface-variant">
              {mode === 'our-plan' ? 'Sorted by sowing deadline' : 'First-come booking order'}
            </span>
          </div>

          <div ref={listRef} className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {orderedFarms.map((farm) => (
              <FarmCard
                key={farm.id}
                farm={farm}
                job={jobByFarm.get(farm.id) ?? null}
                balers={balers}
                tonnesPerAcre={tonnesPerAcre}
                overrideWarnings={overrideWarningsByFarm[farm.id]}
                onOverride={plan ? onOverrideFarm : undefined}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
