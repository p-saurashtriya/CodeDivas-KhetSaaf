import {
  CalendarPlus,
  CheckCircle2,
  Database,
  Languages,
  LayoutDashboard,
  Route,
  Tractor,
  Truck,
  XCircle,
} from 'lucide-react';
import { useMemo } from 'react';
import { COPY, type Lang } from '../i18n/translations';
import { cloneSampleData } from '../planner/sampleData';
import { runPlan } from '../planner/scheduler';

interface LandingViewProps {
  lang?: Lang;
  onToggleLang?: () => void;
  onOpenPlanner: () => void;
  onBookPickup: () => void;
}

const STEP_ICONS = [CalendarPlus, Route, Truck] as const;

export function LandingView({
  lang = 'en',
  onToggleLang,
  onOpenPlanner,
  onBookPickup,
}: LandingViewProps) {
  const t = COPY[lang];
  const tl = t.landing;
  const sampleComparison = useMemo(() => {
    const data = cloneSampleData();
    const bookingPlan = runPlan({ ...data, mode: 'booking-order' });
    const ourPlan = runPlan({ ...data, mode: 'our-plan' });
    return {
      bookingMissed: bookingPlan.missedCount,
      ourMissed: ourPlan.missedCount,
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-surface text-on-surface">
      {/* Full-screen Hero (100svh) */}
      <section
        aria-label="KhetSaaf overview"
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-primary"
      >
        <img
          src="/hero.jpg"
          alt="Tractor baling straw in an open golden field"
          className="animate-hero-zoom absolute inset-0 h-full w-full origin-[84%_42%] object-cover object-[88%_42%] md:origin-[76%_42%] md:object-[50%_42%]"
        />

        {/* Soft deep-green gradient only behind the text: bottom on phone, left on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] bg-[linear-gradient(to_top,rgba(18,53,31,0.96)_0%,rgba(18,53,31,0.86)_48%,rgba(18,53,31,0.36)_76%,rgba(18,53,31,0)_100%)] md:inset-y-0 md:left-0 md:right-auto md:h-full md:w-[68%] md:bg-[linear-gradient(to_right,rgba(18,53,31,0.94)_0%,rgba(18,53,31,0.82)_44%,rgba(18,53,31,0.32)_76%,rgba(18,53,31,0)_100%)]"
        />

        {/* Slim header */}
        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 pb-2 sm:px-6 md:px-10 md:pt-6">
          <div className="inline-flex min-h-[44px] items-center gap-2 rounded-control bg-primary/80 px-3 text-on-primary">
            <Tractor className="h-5 w-5 text-lime" aria-hidden="true" />
            <span className="font-headline text-xl font-bold tracking-tight">KhetSaaf</span>
          </div>
          <div className="flex items-center gap-2">
            {onToggleLang && (
              <button
                type="button"
                onClick={onToggleLang}
                aria-label={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
                className="btn-press inline-flex min-h-[44px] items-center gap-1 rounded-full border border-on-primary/40 bg-primary/80 px-3 text-sm font-bold text-on-primary hover:bg-primary"
              >
                <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
              </button>
            )}
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1.5 text-sm font-bold text-primary whitespace-nowrap"
              data-testid="landing-sample-badge"
            >
              <Database className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.sampleData}</span>
            </span>
          </div>
        </header>

        {/* Hero copy, actions, and calculated comparison card */}
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-4 pt-20 pb-8 sm:px-6 md:justify-center md:px-10 md:py-12">
          <div className="flex max-w-xl flex-col gap-5">
            <span className="animate-fade-up inline-flex w-fit items-center rounded-full border border-lime/40 bg-primary/70 px-3.5 py-1.5 text-sm font-bold text-lime whitespace-nowrap">
              HLT-WM-10 · Sustainability
            </span>

            <div className="animate-fade-up flex flex-col gap-3">
              <h1 className="font-headline text-[38px] font-bold leading-[1.06] tracking-tight text-on-primary sm:text-5xl lg:text-[60px]">
                {tl.headlineStart}{' '}
                <span className="text-lime">{tl.headlineAccent}</span>
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-on-primary/95 sm:text-lg">
                {tl.tagline}
              </p>
            </div>

            <div className="animate-fade-up flex flex-col gap-3 sm:max-w-md sm:flex-row">
              <button
                type="button"
                onClick={onOpenPlanner}
                className="btn-press inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-control bg-lime px-6 py-3 text-base font-bold text-on-lime hover:bg-lime/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-on-primary"
              >
                <LayoutDashboard className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{tl.openPlanner}</span>
              </button>
              <button
                type="button"
                onClick={onBookPickup}
                className="btn-press inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-control border border-on-primary/90 bg-primary/60 px-6 py-3 text-base font-bold text-on-primary hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
              >
                <CalendarPlus className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{tl.bookPickup}</span>
              </button>
            </div>

            {/* Compact planner-calculated comparison card */}
            <div
              aria-label="Missed farms comparison"
              data-testid="landing-comparison-card"
              className="animate-fade-up card-lift mt-1 w-full max-w-md rounded-card border border-lime/35 bg-primary/90 p-4 text-on-primary"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-on-primary/90">{tl.missedFarms}</span>
                <span className="rounded-full bg-on-primary/15 px-2.5 py-0.5 text-sm font-bold text-lime">
                  {t.sampleData}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1 rounded-control bg-on-primary/10 px-3 py-2.5">
                  <span className="text-sm text-on-primary/85">{tl.bookingOrder}</span>
                  <span
                    data-testid="landing-booking-missed"
                    className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold tabular-nums text-error-container"
                  >
                    <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{sampleComparison.bookingMissed}</span>
                  </span>
                </div>
                <div className="flex flex-col gap-1 rounded-control bg-lime px-3 py-2.5 text-primary">
                  <span className="text-sm font-bold">{tl.ourPlan}</span>
                  <span
                    data-testid="landing-our-missed"
                    className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold tabular-nums text-primary"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{sampleComparison.ourMissed}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem context line */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-12 pb-6 sm:px-6 md:px-10 md:pt-16">
        <p className="max-w-3xl font-headline text-2xl font-bold leading-snug text-primary sm:text-3xl">
          {tl.contextLine}
        </p>
      </section>

      {/* Three numbered steps */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 pb-14 sm:px-6 md:px-10 md:pb-20">
        <section aria-label="How it works" className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {tl.steps.map(({ number, title, line }, idx) => {
            const Icon = STEP_ICONS[idx];
            return (
              <article
                key={number}
                className="card-lift flex flex-col gap-4 rounded-card border border-outline-variant bg-surface-card p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-control bg-lime text-primary">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="font-headline text-2xl font-bold tabular-nums text-on-surface-variant">
                    {number}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-headline text-2xl font-bold text-primary">{title}</h2>
                  <p className="text-base leading-relaxed text-on-surface-variant">{line}</p>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {/* Closing band */}
      <section aria-label="Open the planner" className="bg-primary text-on-primary">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-5 px-4 py-12 sm:px-6 md:flex-row md:items-center md:px-10 md:py-14">
          <h2 className="max-w-xl font-headline text-3xl font-bold leading-tight sm:text-4xl">
            {tl.headlineStart} <span className="text-lime">{tl.headlineAccent}</span>
          </h2>
          <button
            type="button"
            onClick={onOpenPlanner}
            className="btn-press inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-control bg-lime px-7 py-3 text-base font-bold text-on-lime hover:bg-lime/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-on-primary sm:w-auto"
          >
            <LayoutDashboard className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{tl.openPlanner}</span>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-outline-variant bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-2 px-4 py-6 text-sm text-on-surface-variant sm:flex-row sm:items-center sm:px-6 md:px-10">
          <span className="font-bold text-primary">Team Divas</span>
          <span>Photo: Mazhar Arslanoglu / Pexels</span>
        </div>
      </footer>
    </div>
  );
}
