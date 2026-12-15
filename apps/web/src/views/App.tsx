import { useState } from 'react';
import type { SimulationDto } from '../infrastructure/api';
import {
  advanceSimulation,
  restartSimulation,
  rewindSimulation,
} from '../viewmodels/simulationControlsViewModel';
import {
  createWelcomeState,
  submitWelcome,
  type WelcomeState,
} from '../viewmodels/welcomeViewModel';
import { SimulationView } from './SimulationView';
import { WelcomeView } from './WelcomeView';

export function App() {
  const [welcome, setWelcome] = useState<WelcomeState>(createWelcomeState);
  const [simLoading, setSimLoading] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);

  async function handleSubmit() {
    let snapshot = welcome;
    setWelcome((s) => {
      snapshot = { ...s, loading: true, error: null };
      return snapshot;
    });
    const next = await submitWelcome(snapshot);
    setWelcome(next);
  }

  async function handleAdvance(simulation: SimulationDto) {
    setSimLoading(true);
    const next = await advanceSimulation({
      simulation,
      loading: true,
      error: null,
    });
    setWelcome((s) => ({ ...s, simulation: next.simulation }));
    setSimError(next.error);
    setSimLoading(false);
  }

  async function handleRewind(simulation: SimulationDto) {
    setSimLoading(true);
    const next = await rewindSimulation({
      simulation,
      loading: true,
      error: null,
    });
    setWelcome((s) => ({ ...s, simulation: next.simulation }));
    setSimError(next.error);
    setSimLoading(false);
  }

  async function handleRestart(simulation: SimulationDto) {
    setSimLoading(true);
    const result = await restartSimulation({
      simulation,
      loading: true,
      error: null,
    });
    setSimLoading(false);
    if (!result.ok) {
      setSimError(result.error);
      return;
    }
    setSimError(null);
    setWelcome(createWelcomeState());
  }

  if (welcome.simulation) {
    const simulation = welcome.simulation;
    return (
      <SimulationView
        simulation={simulation}
        loading={simLoading}
        error={simError}
        onAdvance={() => {
          void handleAdvance(simulation);
        }}
        onRewind={() => {
          void handleRewind(simulation);
        }}
        onRestart={() => {
          void handleRestart(simulation);
        }}
      />
    );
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
