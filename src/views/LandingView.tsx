import { CalendarPlus, LayoutDashboard, Route, Tractor, Truck } from 'lucide-react';
import heroPaddy from '../assets/hero-paddy.png';

interface LandingViewProps {
  onOpenPlanner: () => void;
  onBookPickup: () => void;
}

const STEPS = [
  { icon: CalendarPlus, title: 'Book' },
  { icon: Route, title: 'Plan' },
  { icon: Truck, title: 'Collect' },
];

export function LandingView({ onOpenPlanner, onBookPickup }: LandingViewProps) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <section
        aria-label="KhetSaaf overview"
        className="relative flex min-h-[88svh] w-full flex-col justify-between overflow-hidden bg-primary lg:min-h-[max(96svh,880px)]"
      >
        <img
          src={heroPaddy}
          alt="Early-morning harvested paddy field with a tractor carrying straw bales"
          className="animate-hero-zoom absolute inset-0 h-full w-full object-cover object-[50%_36%] origin-[50%_36%]"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgba(18,53,31,0.96)_0%,rgba(18,53,31,0.78)_48%,rgba(18,53,31,0.28)_76%,rgba(18,53,31,0)_100%)]"
          aria-hidden="true"
        />

        <header className="relative z-10 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 pt-5 sm:px-6">
          <div className="inline-flex min-h-[48px] items-center gap-2 rounded-control bg-primary/85 px-3 text-on-primary">
            <Tractor className="h-5 w-5" aria-hidden="true" />
            <span className="font-headline text-xl font-bold">KhetSaaf</span>
          </div>
          <span className="inline-flex items-center rounded-full bg-lime px-3 py-1.5 text-sm font-bold text-primary whitespace-nowrap">
            HLT-WM-10 · Sustainability
          </span>
        </header>

        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 pt-16 pb-10 sm:px-6 sm:pb-14">
          <div className="animate-fade-up flex max-w-2xl flex-col gap-4">
            <h1 className="font-headline text-[34px] font-bold leading-[1.08] tracking-tight text-on-primary sm:text-5xl">
              Clear every field before sowing day
            </h1>
            <p className="text-base leading-relaxed text-on-primary/95 sm:text-lg">
              One plan for balers, trucks and buyers, so straw gets collected instead of burnt.
            </p>
          </div>

          <div className="animate-fade-up-delay flex flex-col gap-3 sm:max-w-lg sm:flex-row">
            <button
              type="button"
              onClick={onOpenPlanner}
              className="btn-press inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-control bg-lime px-6 py-3 text-base font-bold text-on-lime hover:bg-lime/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-on-primary"
            >
              <LayoutDashboard className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Open planner</span>
            </button>
            <button
              type="button"
              onClick={onBookPickup}
              className="btn-press inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-control border border-on-primary bg-primary px-6 py-3 text-base font-bold text-on-primary hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
            >
              <CalendarPlus className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Book pickup</span>
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <section aria-label="How it works" className="grid grid-cols-3 gap-3 sm:gap-4">
          {STEPS.map(({ icon: Icon, title }) => (
            <div
              key={title}
              className="flex flex-col items-center justify-center gap-2 rounded-card border border-outline-variant bg-surface-card p-4 text-center sm:p-6"
            >
              <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
              <span className="font-headline text-xl font-bold text-on-surface">{title}</span>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
