import { AlertTriangle, Calendar, Pencil, Tractor } from 'lucide-react';
import { useState } from 'react';
import { formatShortDate } from '../planner/scheduler';
import type { Baler, Farm, Job } from '../planner/types';
import { StatusBadge } from './StatusBadge';

interface FarmCardProps {
  farm: Farm;
  job: Job | null;
  balers: Baler[];
  tonnesPerAcre: number;
  overrideWarnings?: string[];
  onOverride?: (farmId: string, newDate: string, newBalerId: string) => void;
}

export function FarmCard({
  farm,
  job,
  balers,
  tonnesPerAcre,
  overrideWarnings = [],
  onOverride,
}: FarmCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftDate, setDraftDate] = useState(job?.date ?? farm.deadline);
  const [draftBalerId, setDraftBalerId] = useState(job?.balerId ?? balers[0]?.id ?? 'A');

  const status = job?.status ?? farm.status;
  const atRisk = job?.atRisk ?? false;
  const isMissed = status === 'Missed';
  const tonnes = job?.tonnes ?? farm.acres * tonnesPerAcre;
  const dateWarn = draftDate > farm.deadline;

  const openEditor = () => {
    setDraftDate(job?.date ?? farm.deadline);
    setDraftBalerId(job?.balerId ?? balers[0]?.id ?? 'A');
    setEditing((prev) => !prev);
  };

  const applyEdit = () => {
    onOverride?.(farm.id, draftDate, draftBalerId);
    setEditing(false);
  };

  return (
    <article
      className={`flex flex-col gap-3 rounded-card border bg-surface-card p-4 transition-colors ${
        isMissed ? 'border-error' : atRisk ? 'border-warning' : 'border-outline-variant'
      }`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-headline text-xl font-bold leading-snug text-on-surface">
            {farm.name}
          </h3>
          <p className="text-sm text-on-surface-variant">
            {farm.village} · {farm.acres} acres ({tonnes} t) · #{farm.bookedOrder} booked
          </p>
        </div>
        <StatusBadge status={status} atRisk={atRisk} />
      </header>

      <div className="grid grid-cols-1 gap-2 border-t border-surface-container pt-3 text-sm sm:grid-cols-3">
        <div className="flex items-center gap-1.5 text-on-surface">
          <Calendar className="h-4 w-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
          <span className="tabular-nums">Deadline: {formatShortDate(farm.deadline)}</span>
        </div>
        <div className="flex items-center gap-1.5 font-bold text-primary">
          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="tabular-nums">
            {job?.date ? `Assigned: ${formatShortDate(job.date)}` : 'Assigned: —'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-on-surface">
          <Tractor className="h-4 w-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
          <span>{job?.balerId ? `Baler ${job.balerId}` : 'Baler: —'}</span>
        </div>
      </div>

      {job?.reason && (
        <p
          className={`text-sm ${
            isMissed ? 'font-bold text-error' : 'text-on-surface-variant'
          }`}
        >
          {job.reason}
        </p>
      )}

      {overrideWarnings.length > 0 && (
        <div
          role="alert"
          className="flex flex-col gap-1 rounded-control border border-warning bg-warning-container p-3 text-sm font-bold text-on-warning-container"
        >
          {overrideWarnings.map((warning) => (
            <div key={warning} className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{warning}</span>
            </div>
          ))}
        </div>
      )}

      {onOverride && job && (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={openEditor}
            className="btn-press inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control border border-outline-variant bg-surface-low px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container sm:w-fit"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>{editing ? 'Cancel change' : 'Change day or baler'}</span>
          </button>

          {editing && (
            <div className="flex flex-col gap-3 rounded-control border border-outline-variant bg-surface p-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm font-bold text-on-surface">
                  <span>Assigned day</span>
                  <input
                    type="date"
                    value={draftDate}
                    onChange={(e) => setDraftDate(e.target.value)}
                    className="min-h-[48px] rounded-control border border-outline-variant bg-surface-card px-3 text-base font-normal text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm font-bold text-on-surface">
                  <span>Baler</span>
                  <select
                    value={draftBalerId}
                    onChange={(e) => setDraftBalerId(e.target.value)}
                    className="min-h-[48px] rounded-control border border-outline-variant bg-surface-card px-3 text-base font-normal text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {balers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} {b.working ? '' : '(broken)'}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {dateWarn && (
                <p className="flex items-start gap-2 rounded-control border border-warning bg-warning-container p-2.5 text-sm font-bold text-on-warning-container">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Warning: this date misses the sowing deadline ({formatShortDate(farm.deadline)}).
                  </span>
                </p>
              )}

              <button
                type="button"
                onClick={applyEdit}
                className="btn-press inline-flex min-h-[48px] w-full items-center justify-center rounded-control bg-primary px-4 py-2 text-base font-bold text-on-primary sm:w-fit"
              >
                Save assignment
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
