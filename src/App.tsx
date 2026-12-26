import { useState } from 'react';
import { AppHeader, type AppRole } from './components/AppHeader';
import { LandingView } from './views/LandingView';
import { PlaceholderRoleView } from './views/PlaceholderRoleView';

type Screen = 'landing' | AppRole;

const ROLE_SUBTITLES: Record<AppRole, string> = {
  officer: 'Nodal officer planner',
  farmer: 'Book straw pickup',
  operator: 'Operator jobs',
  buyer: 'Buyer receiving',
};

export function App() {
  const [screen, setScreen] = useState<Screen>('landing');

  if (screen === 'landing') {
    return (
      <LandingView
        onOpenPlanner={() => setScreen('officer')}
        onBookPickup={() => setScreen('farmer')}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">
      <AppHeader
        role={screen}
        subtitle={ROLE_SUBTITLES[screen]}
        onSelectRole={(role) => setScreen(role)}
        onGoHome={() => setScreen('landing')}
      />

      {screen === 'officer' && (
        <PlaceholderRoleView
          title="Officer dashboard"
          milestone="Coming in Milestone 3"
          description="Shared baler, truck and buyer planning view for the nodal officer."
          onReturnToOfficer={() => setScreen('officer')}
        />
      )}
      {screen === 'farmer' && (
        <PlaceholderRoleView
          title="Farmer booking"
          milestone="Coming in Milestone 6"
          description="Enter harvest and sowing dates to see your pickup date, status and sample cost breakdown."
          onReturnToOfficer={() => setScreen('officer')}
        />
      )}
      {screen === 'operator' && (
        <PlaceholderRoleView
          title="Operator jobs"
          milestone="Coming in Milestone 7"
          description="Select your baler and update today's jobs from Scheduled to Baling to Baled."
          onReturnToOfficer={() => setScreen('officer')}
        />
      )}
      {screen === 'buyer' && (
        <PlaceholderRoleView
          title="Buyer receiving"
          milestone="Coming in Milestone 8"
          description="Set daily capacity and price per tonne, review incoming truck loads (up to 10 t) and village depot overflow."
          onReturnToOfficer={() => setScreen('officer')}
        />
      )}
    </div>
  );
}

export default App;
