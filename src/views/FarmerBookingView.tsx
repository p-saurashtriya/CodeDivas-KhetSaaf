import { AlertCircle, ArrowLeft, CalendarPlus, CheckCircle2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { COPY, type Lang } from '../i18n/translations';
import { SAMPLE_RATES } from '../planner/sampleData';
import { calculateMoney, formatShortDate } from '../planner/scheduler';
import type { Buyer, Farm, Job } from '../planner/types';

export interface NewBookingInput {
  name: string;
  village: string;
  acres: number;
  harvestDate: string;
  deadline: string;
  x: number;
  y: number;
}

interface FarmerBookingViewProps {
  lang?: Lang;
  today: string;
  tonnesPerAcre: number;
  buyer: Buyer;
  existingFarms: Farm[];
  openedByOfficer?: boolean;
  onBookFarm: (input: NewBookingInput) => Promise<{ farm: Farm; job: Job | null }> | { farm: Farm; job: Job | null };
  onBackToOfficer?: () => void;
}

const VILLAGE_COORDS: Record<string, { x: number; y: number }> = {
  kishanpura: { x: 2.5, y: 2.5 },
  dyalpur: { x: 6, y: 4 },
  kotli: { x: 4, y: 7 },
};

function formatINR(amount: number): string {
  const abs = Math.abs(Math.round(amount)).toLocaleString('en-IN');
  return amount < 0 ? `-₹${abs}` : `₹${abs}`;
}

export function FarmerBookingView({
  lang = 'en',
  today,
  tonnesPerAcre,
  buyer,
  existingFarms,
  openedByOfficer = false,
  onBookFarm,
  onBackToOfficer,
}: FarmerBookingViewProps) {
  const t = COPY[lang].farmer;
  const [name, setName] = useState('Balwinder Singh');
  const [village, setVillage] = useState('Kishanpura');
  const [acresText, setAcresText] = useState('7');
  const [harvestDate, setHarvestDate] = useState(today);
  const [deadline, setDeadline] = useState('2026-11-07');
  const [errors, setErrors] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmation, setConfirmation] = useState<{ farm: Farm; job: Job | null } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const nextErrors: string[] = [];
    const trimmedName = name.trim();
    const trimmedVillage = village.trim();
    const parsedAcres = Number(acresText);

    if (!trimmedName) {
      nextErrors.push('Please enter the farmer name.');
    }
    if (!trimmedVillage) {
      nextErrors.push('Please enter the village name.');
    }
    if (!acresText.trim() || Number.isNaN(parsedAcres) || parsedAcres <= 0) {
      nextErrors.push('Acres must be a number greater than 0.');
    }
    if (!harvestDate) {
      nextErrors.push('Please choose a harvest date.');
    }
    if (!deadline) {
      nextErrors.push('Please choose a sowing deadline.');
    }
    if (harvestDate && deadline && deadline < harvestDate) {
      nextErrors.push('Sowing deadline cannot be before the harvest date.');
    }

    const isDuplicate =
      trimmedName &&
      trimmedVillage &&
      harvestDate &&
      existingFarms.some(
        (f) =>
          f.name.trim().toLowerCase() === trimmedName.toLowerCase() &&
          f.village.trim().toLowerCase() === trimmedVillage.toLowerCase() &&
          f.harvestDate === harvestDate,
      );
    if (isDuplicate) {
      nextErrors.push(
        `A booking already exists for ${trimmedName} in ${trimmedVillage} on ${formatShortDate(harvestDate)}.`,
      );
    }

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors([]);
    setIsSaving(true);
    try {
      const coords = VILLAGE_COORDS[trimmedVillage.toLowerCase()] ?? { x: 3, y: 3 };
      const result = await onBookFarm({
        name: trimmedName,
        village: trimmedVillage,
        acres: parsedAcres,
        harvestDate,
        deadline,
        x: coords.x,
        y: coords.y,
      });
      setConfirmation(result);
    } finally {
      setIsSaving(false);
    }
  };

  const bill = confirmation
    ? calculateMoney(confirmation.farm.acres, tonnesPerAcre, {
        buyerPerT: buyer.pricePerT,
        balingPerT: SAMPLE_RATES.balingPerT,
        transportPerT: SAMPLE_RATES.transportPerT,
      })
    : null;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 pt-5 pb-12">
      <div className="flex items-center gap-3">
        {openedByOfficer && onBackToOfficer && (
          <button
            type="button"
            onClick={onBackToOfficer}
            aria-label="Back to Officer dashboard"
            className="btn-press inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-control border border-outline-variant bg-surface-card text-on-surface hover:bg-surface-low"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <div>
          <h1 className="font-headline text-3xl font-bold text-primary">
            {openedByOfficer ? t.titleOfficer : t.titleFarmer}
          </h1>
          <p className="text-sm text-on-surface-variant">
            {openedByOfficer
              ? 'Book on behalf of a farmer without a phone and assign a pickup date'
              : 'Enter field dates to see your pickup date, status and sample earnings'}
          </p>
        </div>
      </div>

      <section
        aria-label="Pickup booking form"
        className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface-card p-4 sm:p-6"
      >
        <div>
          <h2 className="font-headline text-2xl font-bold text-on-surface">{t.fieldDetails}</h2>
          <p className="text-sm text-on-surface-variant">
            Straw rate: {tonnesPerAcre} t per acre (editable sample value).
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {errors.length > 0 && (
            <div
              role="alert"
              className="flex flex-col gap-1.5 rounded-control border border-error bg-error-container p-3 text-sm font-bold text-on-error-container"
            >
              {errors.map((err) => (
                <div key={err} className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{err}</span>
                </div>
              ))}
            </div>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-on-surface">{t.farmerName}</span>
            <input
              type="text"
              aria-invalid={!name.trim() && errors.length > 0}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Balwinder Singh"
              className="min-h-[48px] w-full rounded-control border border-outline-variant bg-surface-card px-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-on-surface">{t.village}</span>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g. Kishanpura"
                className="min-h-[48px] w-full rounded-control border border-outline-variant bg-surface-card px-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-on-surface">{t.acres}</span>
              <input
                type="number"
                step="0.5"
                inputMode="decimal"
                value={acresText}
                onChange={(e) => setAcresText(e.target.value)}
                placeholder="e.g. 7"
                className="min-h-[48px] w-full rounded-control border border-outline-variant bg-surface-card px-3 text-base tabular-nums text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-on-surface">{t.harvestDate}</span>
              <input
                type="date"
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="min-h-[48px] w-full rounded-control border border-outline-variant bg-surface-card px-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-on-surface">{t.deadline}</span>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="min-h-[48px] w-full rounded-control border border-outline-variant bg-surface-card px-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="btn-press inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-control bg-primary px-6 py-3 text-base font-bold text-on-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CalendarPlus className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{isSaving ? 'Saving…' : t.bookPickup}</span>
          </button>
        </form>
      </section>

      {confirmation && bill && (
        <section
          aria-label="Booking confirmation"
          data-testid="booking-confirmation"
          className={`flex flex-col gap-4 rounded-card border p-4 sm:p-6 ${
            confirmation.job?.status === 'Missed'
              ? 'border-error bg-error-container/50'
              : 'border-primary bg-lime/55'
          }`}
        >
          <header className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-primary">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h2 className="font-headline text-2xl font-bold text-on-surface">
                  Booking saved
                </h2>
              </div>
              <p className="text-sm text-on-surface">
                {confirmation.farm.name} · {confirmation.farm.village} · {confirmation.farm.acres} acres (
                {bill.tonnes} t)
              </p>
            </div>
            <StatusBadge
              status={confirmation.job?.status ?? 'Booked'}
              atRisk={confirmation.job?.atRisk ?? false}
            />
          </header>

          <div className="grid grid-cols-1 gap-2 border-t border-outline-variant/60 pt-3 text-sm sm:grid-cols-2">
            <p className="font-bold text-on-surface tabular-nums">
              Pickup date:{' '}
              <span data-testid="confirmation-date">
                {confirmation.job?.date ? formatShortDate(confirmation.job.date) : 'Missed'}
              </span>
              {confirmation.job?.balerId ? ` · Baler ${confirmation.job.balerId}` : ''}
            </p>
            <p className="text-on-surface-variant tabular-nums">
              Sowing deadline: {formatShortDate(confirmation.farm.deadline)}
            </p>
          </div>

          {confirmation.job?.status === 'Missed' && confirmation.job.reason && (
            <p className="text-sm font-bold text-error">{confirmation.job.reason}</p>
          )}

          <div className="flex flex-col gap-3 border-t border-outline-variant/60 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-headline text-xl font-bold text-on-surface">
                Sample bill &amp; earnings
              </h3>
              <span className="rounded-full border border-outline-variant bg-surface-card px-2.5 py-1 text-sm font-bold text-on-surface">
                Demo only
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <dt className="text-sm text-on-surface-variant">
                  Buyer pays (₹{buyer.pricePerT}/t)
                </dt>
                <dd data-testid="bill-buyer" className="font-headline text-xl font-bold text-on-surface tabular-nums">
                  {formatINR(bill.buyerPayment)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-on-surface-variant">
                  Baling (₹{SAMPLE_RATES.balingPerT}/t)
                </dt>
                <dd data-testid="bill-baling" className="font-headline text-xl font-bold text-on-surface tabular-nums">
                  {formatINR(bill.balingCost)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-on-surface-variant">
                  Transport (₹{SAMPLE_RATES.transportPerT}/t)
                </dt>
                <dd data-testid="bill-transport" className="font-headline text-xl font-bold text-on-surface tabular-nums">
                  {formatINR(bill.transportCost)}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-on-surface">To farmer</dt>
                <dd
                  data-testid="bill-net"
                  className={`font-headline text-2xl font-bold tabular-nums ${
                    bill.farmerNet < 0 ? 'text-error' : 'text-primary'
                  }`}
                >
                  {formatINR(bill.farmerNet)}
                </dd>
              </div>
            </dl>
          </div>

          {onBackToOfficer && (
            <button
              type="button"
              onClick={onBackToOfficer}
              className="btn-press inline-flex min-h-[48px] w-full items-center justify-center rounded-control border border-primary bg-surface-card px-4 text-sm font-bold text-primary hover:bg-surface-low sm:w-fit"
            >
              View on Officer dashboard
            </button>
          )}
        </section>
      )}
    </main>
  );
}
