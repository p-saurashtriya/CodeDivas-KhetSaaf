import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Check,
  CheckCircle2,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { StatusBadge } from '../components/StatusBadge';
import { COPY, type Lang } from '../i18n/translations';
import { formatShortDate } from '../planner/scheduler';
import type { Baler, ReplanResult } from '../planner/types';

interface ReplanViewProps {
  lang?: Lang;
  balers: Baler[];
  selectedBrokenIds: string[];
  brokenOnDate: string;
  replan: ReplanResult | null;
  onToggleBrokenBaler: (balerId: string) => void;
  onApplyPlan: () => void;
  onBack: () => void;
}

export function ReplanView({
  lang = 'en',
  balers,
  selectedBrokenIds,
  brokenOnDate,
  replan,
  onToggleBrokenBaler,
  onApplyPlan,
  onBack,
}: ReplanViewProps) {
  const t = COPY[lang].replan;
  const [pendingBreakAllId, setPendingBreakAllId] = useState<string | null>(null);
  const brokenNames = balers
    .filter((b) => selectedBrokenIds.includes(b.id))
    .map((b) => b.name);
  const workingAfter = balers.filter((b) => !selectedBrokenIds.includes(b.id)).length;
  const allBroken = workingAfter === 0;
  const pendingBaler = balers.find((b) => b.id === pendingBreakAllId) ?? null;

  const handleBalerClick = (balerId: string, isBroken: boolean) => {
    if (!isBroken && workingAfter === 1) {
      setPendingBreakAllId(balerId);
      return;
    }
    setPendingBreakAllId(null);
    onToggleBrokenBaler(balerId);
  };

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 pt-5 pb-28">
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
          <h1 className="font-headline text-3xl font-bold text-primary">{t.title}</h1>
          <p className="text-sm text-on-surface-variant">
            Keep completed jobs and replan remaining farms on working balers ({formatShortDate(brokenOnDate)})
          </p>
        </div>
      </div>

      {/* Choose which baler(s) broke */}
      <section
        aria-label="Select broken baler"
        className="flex flex-col gap-3 rounded-card border border-outline-variant bg-surface-card p-4"
      >
        <h2 className="font-headline text-xl font-bold text-on-surface">{t.whichBroke}</h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {balers.map((baler) => {
            const isBroken = selectedBrokenIds.includes(baler.id);
            return (
              <button
                key={baler.id}
                type="button"
                aria-pressed={isBroken}
                onClick={() => handleBalerClick(baler.id, isBroken)}
                className={`btn-press flex min-h-[56px] items-center justify-between gap-3 rounded-control border px-4 py-3 text-left font-bold transition-colors ${
                  isBroken
                    ? 'border-error bg-error-container text-on-error-container'
                    : 'border-outline-variant bg-surface-low text-on-surface hover:bg-surface-container'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Wrench className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{baler.name}</span>
                </span>
                <span className="text-sm">
                  {isBroken ? 'Broken' : 'Working'}
                </span>
              </button>
            );
          })}
        </div>

        {pendingBaler && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-control border border-error bg-error-container p-4 text-sm font-bold text-on-error-container"
          >
            <p>
              Breaking {pendingBaler.name} leaves 0 working balers — all pending farms will be marked Missed. Continue?
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const id = pendingBaler.id;
                  setPendingBreakAllId(null);
                  onToggleBrokenBaler(id);
                }}
                className="btn-press inline-flex min-h-[48px] items-center rounded-control bg-error px-4 text-sm font-bold text-on-primary"
              >
                Break last baler
              </button>
              <button
                type="button"
                onClick={() => setPendingBreakAllId(null)}
                className="btn-press inline-flex min-h-[48px] items-center rounded-control border border-outline-variant bg-surface-card px-4 text-sm font-bold text-on-surface"
              >
                Keep working
              </button>
            </div>
          </div>
        )}
      </section>

      {replan && (
        <>
          {/* What broke summary banner */}
          <section
            aria-label="Replan summary"
            className={`flex flex-col gap-4 rounded-card border p-4 sm:p-5 ${
              allBroken
                ? 'border-error bg-error-container text-on-error-container'
                : 'border-warning bg-warning-container text-on-warning-container'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="font-headline text-xl font-bold">
                  {brokenNames.length > 0
                    ? `${brokenNames.join(' and ')} broken on ${formatShortDate(brokenOnDate)}`
                    : 'All selected balers working'}
                </h2>
                <p className="text-sm">
                  {allBroken
                    ? '0 balers working. Every pending farm is marked Missed.'
                    : `${workingAfter} of ${balers.length} balers still working. Truck km: ${replan.previousPlan.totalTruckKm.toFixed(1)} → ${replan.newPlan.totalTruckKm.toFixed(1)} km (calculated).`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-current/20 pt-3">
              <div>
                <span className="block text-sm font-bold">{t.moved}</span>
                <span data-testid="replan-moved" className="font-headline text-3xl font-bold">
                  <AnimatedCounter value={replan.movedCount} />
                </span>
              </div>
              <div>
                <span className="block text-sm font-bold">{t.unchanged}</span>
                <span data-testid="replan-unchanged" className="font-headline text-3xl font-bold">
                  <AnimatedCounter value={replan.unchangedCount} />
                </span>
              </div>
              <div>
                <span className="block text-sm font-bold">{t.missed}</span>
                <span data-testid="replan-missed" className="font-headline text-3xl font-bold">
                  <AnimatedCounter value={replan.missedCount} />
                </span>
              </div>
            </div>
          </section>

          {/* Every farm with old and new day */}
          <section aria-label="Farm schedule changes" className="flex flex-col gap-3">
            <h2 className="font-headline text-2xl font-bold text-on-surface">
              {t.beforeAfter}
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {replan.changes.map((item) => {
                const isMoved = item.changeType === 'moved';
                const isMissed = item.changeType === 'missed';
                return (
                  <article
                    key={item.farmId}
                    className={`flex flex-col gap-3 rounded-card border p-4 ${
                      isMissed
                        ? 'border-error bg-surface-card'
                        : isMoved
                          ? 'border-primary bg-lime/55'
                          : 'border-outline-variant bg-surface-card'
                    }`}
                  >
                    <header className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-headline text-xl font-bold text-on-surface">
                          {item.farmName}
                        </h3>
                        <p className="text-sm text-on-surface-variant">
                          {item.village} · Deadline: {formatShortDate(item.deadline)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {isMoved && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-primary bg-surface-card px-2.5 py-1 text-sm font-bold text-primary whitespace-nowrap">
                            <ArrowRightLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Moved</span>
                          </span>
                        )}
                        {isMissed && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-error bg-error-container px-2.5 py-1 text-sm font-bold text-on-error-container whitespace-nowrap">
                            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Missed</span>
                          </span>
                        )}
                        {item.changeType === 'unchanged' && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-low px-2.5 py-1 text-sm font-bold text-on-surface whitespace-nowrap">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                            <span>Unchanged</span>
                          </span>
                        )}
                        {item.atRisk && !isMissed && (
                          <StatusBadge status={item.newStatus} atRisk />
                        )}
                      </div>
                    </header>

                    <div className="flex flex-wrap items-center gap-2 border-t border-outline-variant/60 pt-2.5 text-sm font-bold text-on-surface">
                      <span className="tabular-nums">
                        {item.oldDate ? formatShortDate(item.oldDate) : '—'}
                        {item.oldBalerId ? ` (Baler ${item.oldBalerId})` : ''}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className={`tabular-nums ${isMissed ? 'text-error' : 'text-primary'}`}>
                        {item.newDate ? formatShortDate(item.newDate) : 'Missed'}
                        {item.newBalerId ? ` (Baler ${item.newBalerId})` : ''}
                      </span>
                    </div>

                    {isMissed && item.reason && (
                      <p className="text-sm font-bold text-error">{item.reason}</p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          <footer className="sticky bottom-0 z-20 -mx-4 border-t border-outline-variant bg-surface px-4 py-3">
            <button
              type="button"
              onClick={onApplyPlan}
              className="btn-press inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-control bg-primary px-6 py-3 text-base font-bold text-on-primary hover:bg-primary/90"
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              <span>{t.applyPlan}</span>
            </button>
          </footer>
        </>
      )}
    </main>
  );
}
