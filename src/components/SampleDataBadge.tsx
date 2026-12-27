import { Database } from 'lucide-react';
import { COPY, type Lang } from '../i18n/translations';

export function SampleDataBadge({ lang = 'en' }: { lang?: Lang }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-sm font-bold text-primary whitespace-nowrap"
      data-testid="sample-data-badge"
    >
      <Database className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{COPY[lang].sampleData}</span>
    </span>
  );
}
