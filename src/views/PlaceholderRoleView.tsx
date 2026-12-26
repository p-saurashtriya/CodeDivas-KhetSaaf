import { Clock } from 'lucide-react';

interface PlaceholderRoleViewProps {
  title: string;
  milestone: string;
  description: string;
  onReturnToOfficer: () => void;
}

export function PlaceholderRoleView({
  title,
  milestone,
  description,
  onReturnToOfficer,
}: PlaceholderRoleViewProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-6">
      <section className="flex flex-col gap-3 rounded-card border border-outline-variant bg-surface-card p-5">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 text-sm font-bold text-on-surface-variant">
          <Clock className="h-4 w-4" aria-hidden="true" />
          <span>{milestone}</span>
        </span>
        <h1 className="font-headline text-2xl font-bold text-primary">{title}</h1>
        <p className="text-base text-on-surface-variant">{description}</p>
        <button
          type="button"
          onClick={onReturnToOfficer}
          className="btn-press mt-2 inline-flex min-h-[48px] w-full items-center justify-center rounded-control bg-primary px-5 py-3 text-base font-bold text-on-primary sm:w-fit"
        >
          Open Officer dashboard
        </button>
      </section>
    </main>
  );
}
