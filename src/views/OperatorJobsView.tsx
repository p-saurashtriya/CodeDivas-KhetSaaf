import { AlertTriangle, CheckCircle2, Play, Tractor } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { COPY, type Lang } from '../i18n/translations';
import { formatShortDate } from '../planner/scheduler';
import type { Baler, Farm, Job } from '../planner/types';

interface OperatorJobsViewProps {
  lang?: Lang;
  balers: Baler[];
  farms: Farm[];
  jobs: Job[];
  today: string;
  planHasRun: boolean;
  onStartJob: (farmId: string) => void;
  onCompleteJob: (farmId: string) => void;
  onRunPlan: () => void;
}

export function OperatorJobsView({
  lang = 'en',
  balers,
  farms,
  jobs,
  today,
  planHasRun,
  onStartJob,
  onCompleteJob,
  onRunPlan,
}: OperatorJobsViewProps) {
  const t = COPY[lang].operator;
  const [selectedBalerId, setSelectedBalerId] = useState(balers[0]?.id ?? 'A');
  const [scope, setScope] = useState<'today' | 'all'>('today');

  const selectedBaler = balers.find((b) => b.id === selectedBalerId) ?? balers[0];
  const farmById = new Map(farms.map((f) => [f.id, f]));

  const balerJobs = jobs
    .filter((j) => j.balerId === selectedBalerId && j.status !== 'Missed' && j.date !== null)
    .filter((j) => (scope === 'today' ? j.date === today : true))
    .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));

  const hasActiveBaling = balerJobs.some((j) => j.status === 'Baling');
  const nextStartableFarmId = hasActiveBaling
    ? null
    : balerJobs.find((j) => j.status === 'Scheduled')?.farmId ?? null;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 pt-5 pb-12">
      <div>
        <h1 className="font-headline text-3xl font-bold text-primary">{t.title}</h1>
        <p className="text-sm text-on-surface-variant">
          Today: {formatShortDate(today)} · Tap Start, then Done as each field is baled
        </p>
      </div>

      {/* Baler selector */}
      <section aria-label="Baler selector" className="flex flex-col gap-2">
        <span className="text-sm font-bold text-on-surface">{t.selectBaler}</span>
        <div className="grid grid-cols-2 gap-2.5">
          {balers.map((baler) => {
            const active = baler.id === selectedBalerId;
            return (
              <button
                key={baler.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedBalerId(baler.id)}
                className={`btn-press flex min-h-[52px] items-center justify-center gap-2 rounded-control border px-4 py-2 text-base font-bold ${
                  active
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-outline-variant bg-surface-card text-on-surface hover:bg-surface-low'
                }`}
              >
                <Tractor className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {baler.name}
                  {!baler.working ? ' (broken)' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {selectedBaler && !selectedBaler.working && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-card border border-error bg-error-container p-4 text-sm font-bold text-on-error-container"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{selectedBaler.name} is marked broken. Pending jobs were moved during replanning.</span>
        </div>
      )}

      {!planHasRun ? (
        <section className="flex flex-col items-start gap-3 rounded-card border border-warning/50 bg-warning-container p-5 text-on-warning-container">
          <h2 className="font-headline text-2xl font-bold">Plan not run yet</h2>
          <p className="text-sm">Run the planner first to see today&apos;s assigned jobs.</p>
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-2xl font-bold text-on-surface">
              {scope === 'today' ? `Today's jobs (${balerJobs.length})` : `All assigned jobs (${balerJobs.length})`}
            </h2>
            <div className="inline-flex gap-1 rounded-control border border-outline-variant bg-surface-container p-1">
              <button
                type="button"
                aria-pressed={scope === 'today'}
                onClick={() => setScope('today')}
                className={`btn-press min-h-[48px] rounded-lg px-3 text-sm font-bold ${
                  scope === 'today'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                aria-pressed={scope === 'all'}
                onClick={() => setScope('all')}
                className={`btn-press min-h-[48px] rounded-lg px-3 text-sm font-bold ${
                  scope === 'all'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                All days
              </button>
            </div>
          </div>

          {balerJobs.length === 0 ? (
            <section className="rounded-card border border-dashed border-outline bg-surface-card p-6 text-center text-on-surface-variant">
              No jobs assigned to {selectedBaler?.name ?? `Baler ${selectedBalerId}`}{' '}
              {scope === 'today' ? `on ${formatShortDate(today)}.` : 'right now.'}
            </section>
          ) : (
            <div className="flex flex-col gap-3">
              {balerJobs.map((job) => {
                const farm = farmById.get(job.farmId);
                if (!farm) return null;

                const canStart = job.farmId === nextStartableFarmId;
                const canDone = job.status === 'Baling';

                return (
                  <article
                    key={job.farmId}
                    data-testid={`operator-job-${job.farmId}`}
                    className={`flex flex-col gap-3 rounded-card border bg-surface-card p-4 ${
                      job.status === 'Baling'
                        ? 'border-warning'
                        : job.status === 'Baled' || job.status === 'Delivered'
                          ? 'border-primary'
                          : 'border-outline-variant'
                    }`}
                  >
                    <header className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-headline text-xl font-bold text-on-surface">
                          {farm.name}
                        </h3>
                        <p className="text-sm text-on-surface-variant">
                          {farm.village} · {farm.acres} acres ({job.tonnes} t)
                        </p>
                      </div>
                      <StatusBadge status={job.status} atRisk={job.atRisk} />
                    </header>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-container pt-2.5 text-sm">
                      <span className="font-bold text-primary tabular-nums">
                        Date: {formatShortDate(job.date)}
                      </span>
                      <span className="text-on-surface-variant tabular-nums">
                        Deadline: {formatShortDate(farm.deadline)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={!canStart}
                        onClick={() => onStartJob(job.farmId)}
                        className="btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-primary px-4 py-2 text-base font-bold text-on-primary disabled:cursor-not-allowed disabled:bg-surface-high disabled:text-on-surface-variant"
                      >
                        <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t.start}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!canDone}
                        onClick={() => onCompleteJob(job.farmId)}
                        className="btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-lime px-4 py-2 text-base font-bold text-on-lime disabled:cursor-not-allowed disabled:bg-surface-high disabled:text-on-surface-variant"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t.done}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </main>
  );
}
