import { useState } from 'react';
import {
  createWelcomeState,
  submitWelcome,
  type WelcomeState,
} from '../viewmodels/welcomeViewModel';
import { SimulationView } from './SimulationView';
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
    return <SimulationView simulation={welcome.simulation} />;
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
