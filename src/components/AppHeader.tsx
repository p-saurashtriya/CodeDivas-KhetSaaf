import { Languages, Tractor } from 'lucide-react';
import { COPY, type Lang } from '../i18n/translations';
import { SampleDataBadge } from './SampleDataBadge';

export type AppRole = 'officer' | 'farmer' | 'operator' | 'buyer';

const ROLE_IDS: AppRole[] = ['officer', 'farmer', 'operator', 'buyer'];

interface AppHeaderProps {
  role: AppRole;
  subtitle: string;
  lang: Lang;
  onToggleLang: () => void;
  onSelectRole: (role: AppRole) => void;
  onGoHome: () => void;
}

export function AppHeader({
  role,
  subtitle,
  lang,
  onToggleLang,
  onSelectRole,
  onGoHome,
}: AppHeaderProps) {
  const t = COPY[lang];
  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 pt-3 pb-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onGoHome}
            className="btn-press flex min-h-[48px] min-w-0 items-center gap-2.5 rounded-control text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
              data-testid="lang-toggle"
              className="btn-press inline-flex min-h-[48px] items-center gap-1 rounded-control border border-outline-variant bg-surface-card px-2.5 text-sm font-bold text-primary hover:bg-surface-low"
            >
              <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>
            <SampleDataBadge lang={lang} />
          </div>
        </div>

        <nav
          aria-label="Role switcher"
          className="grid grid-cols-4 gap-1 rounded-control border border-outline-variant bg-surface-container p-1"
        >
          {ROLE_IDS.map((id) => {
            const active = role === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectRole(id)}
                className={`btn-press flex min-h-[48px] items-center justify-center rounded-lg px-2 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-transparent text-on-surface-variant hover:bg-surface-low hover:text-on-surface'
                }`}
              >
                {t.roles[id]}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
