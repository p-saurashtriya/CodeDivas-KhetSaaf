import { useEffect, useMemo, useState } from 'react';
import { AppHeader, type AppRole } from './components/AppHeader';
import { COPY, type Lang } from './i18n/translations';
import { cloneSampleData } from './planner/sampleData';
import {
  applyManualOverride,
  hydratePlanFromJobs,
  replanOnBreakdown,
  runPlan,
} from './planner/scheduler';
import type { Baler, Buyer, Depot, Farm, PlanMode, PlanSummary } from './planner/types';
import {
  addFarmToSupabase,
  loadWorkspace,
  resetSampleDataInSupabase,
  savePlanToSupabase,
  updateBuyerInSupabase,
} from './services/khetsaafRepo';
import { BuyerReceivingView } from './views/BuyerReceivingView';
import { ComparisonView } from './views/ComparisonView';
import { FarmerBookingView, type NewBookingInput } from './views/FarmerBookingView';
import { LandingView } from './views/LandingView';
import { OfficerDashboardView } from './views/OfficerDashboardView';
import { OperatorJobsView } from './views/OperatorJobsView';
import { ReplanView } from './views/ReplanView';

type Screen = 'landing' | AppRole | 'replan' | 'compare';

export function App() {
  const seed = cloneSampleData();
  const [screen, setScreen] = useState<Screen>('landing');
  const [lang, setLang] = useState<Lang>('en');
  const [farms, setFarms] = useState<Farm[]>(seed.farms);
  const [balers, setBalers] = useState<Baler[]>(seed.balers);
  const [buyer, setBuyer] = useState<Buyer>(seed.buyer);
  const [depot, setDepot] = useState<Depot>(seed.depot);
  const [today, setToday] = useState<string>(seed.today);
  const [tonnesPerAcre, setTonnesPerAcre] = useState<number>(seed.tonnesPerAcre);
  const [mode, setMode] = useState<PlanMode>('our-plan');
  const [planByMode, setPlanByMode] = useState<Record<PlanMode, PlanSummary | null>>({
    'our-plan': null,
    'booking-order': null,
  });
  const [approved, setApproved] = useState(false);
  const [selectedBrokenIds, setSelectedBrokenIds] = useState<string[]>(['B']);
  const [officerBookingMode, setOfficerBookingMode] = useState(false);
  const [confirmedLoadWeights, setConfirmedLoadWeights] = useState<Record<string, number>>({});
  const [isLoadingWorkspace, setIsLoadingWorkspace] = useState<boolean>(() =>
    Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
  );
  const [dataNotice, setDataNotice] = useState<string | null>(() =>
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
      ? null
      : 'Supabase keys are not configured in .env yet. Showing PRD sample data in session memory.',
  );
  const [dataNoticeIsError, setDataNoticeIsError] = useState(false);
  const [overrideWarnings, setOverrideWarnings] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      return;
    }
    let active = true;
    loadWorkspace()
      .then((ws) => {
        if (!active) return;
        setFarms(ws.farms);
        setBalers(ws.balers);
        setBuyer(ws.buyer);
        setDepot(ws.depot);
        setToday(ws.today);
        setTonnesPerAcre(ws.tonnesPerAcre);
        if (ws.approvedMode) {
          setMode(ws.approvedMode);
          setApproved(true);
        }
        if (ws.jobs.length > 0) {
          const restoredMode = ws.approvedMode ?? 'our-plan';
          const restored = hydratePlanFromJobs({
            mode: restoredMode,
            jobs: ws.jobs,
            farms: ws.farms,
            buyer: ws.buyer,
            depot: ws.depot,
            tonnesPerAcre: ws.tonnesPerAcre,
          });
          setPlanByMode((prev) => ({ ...prev, [restoredMode]: restored }));
        }
        if (ws.warning) {
          setDataNotice(ws.warning);
          setDataNoticeIsError(true);
        }
      })
      .finally(() => {
        if (active) setIsLoadingWorkspace(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentPlan = planByMode[mode];

  const replanPreview = useMemo(() => {
    if (screen !== 'replan') return null;
    const basePlan =
      planByMode['our-plan'] ??
      runPlan({
        farms,
        balers,
        buyer,
        depot,
        mode: 'our-plan',
        today,
        tonnesPerAcre,
      });
    return replanOnBreakdown({
      previousPlan: basePlan,
      farms,
      balers: balers.map((b) => ({ ...b, working: true })),
      brokenBalerIds: selectedBrokenIds,
      brokenOnDate: today,
      buyer,
      depot,
      today,
      tonnesPerAcre,
    });
  }, [screen, planByMode, farms, balers, selectedBrokenIds, buyer, depot, today, tonnesPerAcre]);

  const comparisonPlans = useMemo(() => {
    if (screen !== 'compare') return null;
    return {
      bookingPlan: runPlan({
        farms,
        balers,
        buyer,
        depot,
        mode: 'booking-order',
        today,
        tonnesPerAcre,
      }),
      ourPlan: runPlan({
        farms,
        balers,
        buyer,
        depot,
        mode: 'our-plan',
        today,
        tonnesPerAcre,
      }),
    };
  }, [screen, farms, balers, buyer, depot, today, tonnesPerAcre]);

  const handleUseOurPlanFromCompare = () => {
    if (!comparisonPlans) return;
    setMode('our-plan');
    setPlanByMode({
      'booking-order': comparisonPlans.bookingPlan,
      'our-plan': comparisonPlans.ourPlan,
    });
    setOverrideWarnings({});
    setScreen('officer');
  };

  const handleToggleBrokenBaler = (balerId: string) => {
    setSelectedBrokenIds((prev) =>
      prev.includes(balerId) ? prev.filter((id) => id !== balerId) : [...prev, balerId],
    );
  };

  const handleApplyReplan = () => {
    if (!replanPreview) return;
    const nextBalers = balers.map((b) => ({
      ...b,
      working: !selectedBrokenIds.includes(b.id),
    }));
    setBalers(nextBalers);
    setMode('our-plan');
    setPlanByMode((prev) => ({ ...prev, 'our-plan': replanPreview.newPlan }));
    setOverrideWarnings({});
    setApproved(false);
    setScreen('officer');
    void savePlanToSupabase({
      mode: 'our-plan',
      jobs: replanPreview.newPlan.jobs,
      balers: nextBalers,
      approved: false,
    });
  };

  const handleRunPlan = (targetMode: PlanMode = mode) => {
    const computed = runPlan({
      farms,
      balers,
      buyer,
      depot,
      mode: targetMode,
      today,
      tonnesPerAcre,
    });
    setPlanByMode((prev) => ({ ...prev, [targetMode]: computed }));
    setOverrideWarnings({});
    setApproved(false);
    void savePlanToSupabase({
      mode: targetMode,
      jobs: computed.jobs,
      balers,
      approved: false,
    });
  };

  const handleChangeMode = (nextMode: PlanMode) => {
    setMode(nextMode);
    if (!planByMode[nextMode] && planByMode[mode]) {
      const computed = runPlan({
        farms,
        balers,
        buyer,
        depot,
        mode: nextMode,
        today,
        tonnesPerAcre,
      });
      setPlanByMode((prev) => ({ ...prev, [nextMode]: computed }));
    }
  };

  const handleApprove = () => {
    if (!currentPlan) return;
    setApproved(true);
    void savePlanToSupabase({
      mode,
      jobs: currentPlan.jobs,
      balers,
      approved: true,
    });
  };

  const handleOverrideFarm = (farmId: string, newDate: string, newBalerId: string) => {
    if (!currentPlan) return;
    const result = applyManualOverride({
      plan: currentPlan,
      farms,
      balers,
      buyer,
      depot,
      farmId,
      newDate,
      newBalerId,
      tonnesPerAcre,
    });
    setPlanByMode((prev) => ({ ...prev, [mode]: result.plan }));
    setOverrideWarnings((prev) => ({ ...prev, [farmId]: result.warnings }));
    setApproved(false);
    void savePlanToSupabase({
      mode,
      jobs: result.plan.jobs,
      balers,
      approved: false,
    });
  };

  const handleBookFarm = async (input: NewBookingInput) => {
    const nextOrder =
      farms.reduce((max, f) => Math.max(max, f.bookedOrder), 0) + 1;
    const newFarm: Farm = {
      id: `farm-${Date.now()}-${nextOrder}`,
      name: input.name,
      village: input.village,
      x: input.x,
      y: input.y,
      acres: input.acres,
      harvestDate: input.harvestDate,
      deadline: input.deadline,
      bookedOrder: nextOrder,
      status: 'Booked',
    };
    const nextFarms = [...farms, newFarm];
    setFarms(nextFarms);

    const recomputedOur = runPlan({
      farms: nextFarms,
      balers,
      buyer,
      depot,
      mode: 'our-plan',
      today,
      tonnesPerAcre,
    });
    const recomputedBooking = runPlan({
      farms: nextFarms,
      balers,
      buyer,
      depot,
      mode: 'booking-order',
      today,
      tonnesPerAcre,
    });
    setPlanByMode({ 'our-plan': recomputedOur, 'booking-order': recomputedBooking });
    setApproved(false);

    await addFarmToSupabase(newFarm);
    await savePlanToSupabase({
      mode: 'our-plan',
      jobs: recomputedOur.jobs,
      balers,
      approved: false,
    });

    const assignedJob = recomputedOur.jobs.find((j) => j.farmId === newFarm.id) ?? null;
    return { farm: newFarm, job: assignedJob };
  };

  const handleUpdateJobStatus = (farmId: string, nextStatus: 'Baling' | 'Baled') => {
    const activePlan = planByMode['our-plan'];
    if (!activePlan) return;
    const nextJobs = activePlan.jobs.map((j) =>
      j.farmId === farmId ? { ...j, status: nextStatus } : j,
    );
    const updatedOur = { ...activePlan, jobs: nextJobs };
    setPlanByMode((prev) => ({ ...prev, 'our-plan': updatedOur }));
    setFarms((prev) => prev.map((f) => (f.id === farmId ? { ...f, status: nextStatus } : f)));
    void savePlanToSupabase({
      mode: 'our-plan',
      jobs: nextJobs,
      balers,
      approved,
    });
  };

  const handleUpdateBuyer = (dailyCapacityT: number, pricePerT: number) => {
    const nextBuyer: Buyer = { ...buyer, dailyCapacityT, pricePerT };
    setBuyer(nextBuyer);
    setPlanByMode((prev) => ({
      'our-plan': prev['our-plan']
        ? runPlan({
            farms,
            balers,
            buyer: nextBuyer,
            depot,
            mode: 'our-plan',
            today,
            tonnesPerAcre,
            completedJobs: prev['our-plan'].jobs.filter(
              (j) => j.status === 'Baled' || j.status === 'Delivered',
            ),
          })
        : null,
      'booking-order': prev['booking-order']
        ? runPlan({
            farms,
            balers,
            buyer: nextBuyer,
            depot,
            mode: 'booking-order',
            today,
            tonnesPerAcre,
          })
        : null,
    }));
    void updateBuyerInSupabase(nextBuyer);
  };

  const handleConfirmLoadWeight = (loadId: string, measuredTonnes: number) => {
    setConfirmedLoadWeights((prev) => ({ ...prev, [loadId]: measuredTonnes }));
  };

  const handleResetSample = () => {
    const fresh = cloneSampleData();
    setFarms(fresh.farms);
    setBalers(fresh.balers);
    setBuyer(fresh.buyer);
    setDepot(fresh.depot);
    setToday(fresh.today);
    setTonnesPerAcre(fresh.tonnesPerAcre);
    setPlanByMode({ 'our-plan': null, 'booking-order': null });
    setOverrideWarnings({});
    setConfirmedLoadWeights({});
    setApproved(false);
    void resetSampleDataInSupabase().then((res) => {
      if (!res.ok && res.error && import.meta.env.VITE_SUPABASE_URL) {
        setDataNotice(`Could not reset Supabase data: ${res.error}`);
      } else if (res.ok) {
        setDataNotice('Sample data restored.');
      }
    });
  };

  if (screen === 'landing') {
    return (
      <LandingView
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        onOpenPlanner={() => setScreen('officer')}
        onBookPickup={() => setScreen('farmer')}
      />
    );
  }

  const activeHeaderRole: AppRole =
    screen === 'replan' || screen === 'compare' ? 'officer' : screen;

  const t = COPY[lang];

  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">
      <AppHeader
        role={activeHeaderRole}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        subtitle={
          screen === 'replan'
            ? t.subtitles.replan
            : screen === 'compare'
              ? t.subtitles.compare
              : t.subtitles[activeHeaderRole]
        }
        onSelectRole={(role) => {
          setOfficerBookingMode(false);
          setScreen(role);
        }}
        onGoHome={() => {
          setOfficerBookingMode(false);
          setScreen('landing');
        }}
      />

      {screen === 'officer' && (
        <OfficerDashboardView
          lang={lang}
          farms={farms}
          balers={balers}
          today={today}
          tonnesPerAcre={tonnesPerAcre}
          mode={mode}
          plan={currentPlan}
          approved={approved}
          isLoading={isLoadingWorkspace}
          dataNotice={dataNotice}
          dataNoticeIsError={dataNoticeIsError}
          onDismissNotice={() => {
            setDataNotice(null);
            setDataNoticeIsError(false);
          }}
          overrideWarningsByFarm={overrideWarnings}
          onChangeMode={handleChangeMode}
          onRunPlan={() => handleRunPlan(mode)}
          onApprove={handleApprove}
          onOpenBreakBaler={() => {
            const existingBroken = balers.filter((b) => !b.working).map((b) => b.id);
            setSelectedBrokenIds(existingBroken.length > 0 ? existingBroken : ['B']);
            setScreen('replan');
          }}
          onOpenBookForFarmer={() => {
            setOfficerBookingMode(true);
            setScreen('farmer');
          }}
          onOpenComparison={() => setScreen('compare')}
          onOverrideFarm={handleOverrideFarm}
          onResetSampleData={handleResetSample}
        />
      )}
      {screen === 'compare' && comparisonPlans && (
        <ComparisonView
          farms={farms}
          bookingPlan={comparisonPlans.bookingPlan}
          ourPlan={comparisonPlans.ourPlan}
          onUseOurPlan={handleUseOurPlanFromCompare}
          onBack={() => setScreen('officer')}
        />
      )}
      {screen === 'replan' && (
        <ReplanView
          lang={lang}
          balers={balers}
          selectedBrokenIds={selectedBrokenIds}
          brokenOnDate={today}
          replan={replanPreview}
          onToggleBrokenBaler={handleToggleBrokenBaler}
          onApplyPlan={handleApplyReplan}
          onBack={() => setScreen('officer')}
        />
      )}
      {screen === 'farmer' && (
        <FarmerBookingView
          lang={lang}
          today={today}
          tonnesPerAcre={tonnesPerAcre}
          buyer={buyer}
          existingFarms={farms}
          openedByOfficer={officerBookingMode}
          onBookFarm={handleBookFarm}
          onBackToOfficer={() => {
            setOfficerBookingMode(false);
            setScreen('officer');
          }}
        />
      )}
      {screen === 'operator' && (
        <OperatorJobsView
          lang={lang}
          balers={balers}
          farms={farms}
          jobs={planByMode['our-plan']?.jobs ?? []}
          today={today}
          planHasRun={Boolean(planByMode['our-plan'])}
          onStartJob={(farmId) => handleUpdateJobStatus(farmId, 'Baling')}
          onCompleteJob={(farmId) => handleUpdateJobStatus(farmId, 'Baled')}
          onRunPlan={() => handleRunPlan('our-plan')}
        />
      )}
      {screen === 'buyer' && (
        <BuyerReceivingView
          lang={lang}
          buyer={buyer}
          depot={depot}
          farms={farms}
          today={today}
          tonnesPerAcre={tonnesPerAcre}
          plan={planByMode['our-plan']}
          confirmedWeights={confirmedLoadWeights}
          onUpdateBuyer={handleUpdateBuyer}
          onConfirmLoadWeight={handleConfirmLoadWeight}
          onRunPlan={() => handleRunPlan('our-plan')}
        />
      )}
    </div>
  );
}

export default App;
