import { Tractor } from 'lucide-react';
import { SampleDataBadge } from './SampleDataBadge';

export type AppRole = 'officer' | 'farmer' | 'operator' | 'buyer';

const ROLES: { id: AppRole; label: string }[] = [
  { id: 'officer', label: 'Officer' },
  { id: 'farmer', label: 'Farmer' },
  { id: 'operator', label: 'Operator' },
  { id: 'buyer', label: 'Buyer' },
];

interface AppHeaderProps {
  role: AppRole;
  subtitle: string;
  onSelectRole: (role: AppRole) => void;
  onGoHome: () => void;
}

export function AppHeader({ role, subtitle, onSelectRole, onGoHome }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 pt-3 pb-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="btn-press flex min-h-[48px] items-center gap-2.5 rounded-control text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="KhetSaaf home"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary text-on-primary">
              <Tractor className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-headline text-[22px] font-bold leading-tight text-primary">
                KhetSaaf
              </span>
              <span className="block truncate text-sm leading-tight text-on-surface-variant">
                {subtitle}
              </span>
            </span>
          </button>
          <SampleDataBadge />
        </div>

        <nav
          aria-label="Role switcher"
          className="grid grid-cols-4 gap-1 rounded-control border border-outline-variant bg-surface-container p-1"
        >
          {ROLES.map((item) => {
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectRole(item.id)}
                className={`btn-press flex min-h-[48px] items-center justify-center rounded-lg px-2 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-transparent text-on-surface-variant hover:bg-surface-low hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
