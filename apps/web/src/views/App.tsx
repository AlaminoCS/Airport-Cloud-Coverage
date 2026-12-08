import { useState } from 'react';
import type { SimulationDto } from '../infrastructure/api';
import {
  createWelcomeState,
  submitWelcome,
  type WelcomeState,
} from '../viewmodels/welcomeViewModel';
import { WelcomeView } from './WelcomeView';

export function App() {
  const [welcome, setWelcome] = useState<WelcomeState>(createWelcomeState);

  async function handleSubmit() {
    let snapshot = welcome;
    setWelcome((s) => {
      snapshot = { ...s, loading: true, error: null };
      return snapshot;
    });
    const next = await submitWelcome(snapshot);
    setWelcome(next);
  }

  if (welcome.simulation) {
    return <DayZeroPlaceholder simulation={welcome.simulation} />;
  }

  return (
    <WelcomeView
      sideLengthInput={welcome.sideLengthInput}
      loading={welcome.loading}
      error={welcome.error}
      onSideLengthChange={(value) =>
        setWelcome((s) => ({ ...s, sideLengthInput: value, error: null }))
      }
      onSubmit={() => {
        void handleSubmit();
      }}
    />
  );
}

function DayZeroPlaceholder({ simulation }: { simulation: SimulationDto }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-slate-100">
      <h1 className="text-3xl font-semibold text-emerald-300">
        Airport Cloud Coverage
      </h1>
      <p className="mt-4 text-lg">
        Dia {simulation.currentDay} · status {simulation.status} · mapa{' '}
        {simulation.sideLength}x{simulation.sideLength}
      </p>
      <p className="mt-2 text-slate-400">
        Simulação {simulation.id} pronta (mapa completo na próxima entrega).
      </p>
    </main>
  );
}
