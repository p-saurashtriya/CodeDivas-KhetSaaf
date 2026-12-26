import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  PlayCircle,
  Truck,
  XCircle,
} from 'lucide-react';
import type { FarmStatus } from '../planner/types';

interface StatusBadgeProps {
  status: FarmStatus;
  atRisk?: boolean;
}

const STATUS_CONFIG: Record<
  FarmStatus,
  { icon: typeof CheckCircle2; label: string; className: string }
> = {
  Booked: {
    icon: ClipboardList,
    label: 'Booked',
    className: 'bg-surface-container text-on-surface-variant border-outline-variant',
  },
  Scheduled: {
    icon: CalendarClock,
    label: 'Scheduled',
    className: 'bg-lime text-primary border-primary/30',
  },
  Baling: {
    icon: PlayCircle,
    label: 'Baling',
    className: 'bg-warning-container text-on-warning-container border-warning/40',
  },
  Baled: {
    icon: CheckCircle2,
    label: 'Baled',
    className: 'bg-lime text-primary border-primary',
  },
  Delivered: {
    icon: Truck,
    label: 'Delivered',
    className: 'bg-primary text-on-primary border-primary',
  },
  Missed: {
    icon: XCircle,
    label: 'Missed',
    className: 'bg-error-container text-on-error-container border-error',
  },
};

export function StatusBadge({ status, atRisk = false }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {atRisk && status !== 'Missed' && (
        <span
          role="status"
          className="animate-status-fade inline-flex items-center gap-1 rounded-full border border-warning/50 bg-warning-container px-2.5 py-1 text-sm font-bold text-on-warning-container whitespace-nowrap"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>At risk</span>
        </span>
      )}
      <span
        role="status"
        className={`animate-status-fade inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-sm font-bold whitespace-nowrap ${cfg.className}`}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{cfg.label}</span>
      </span>
    </div>
  );
}
