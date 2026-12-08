import type { SimulationDto } from '../infrastructure/api';
import { AlertsPanel } from './AlertsPanel';
import { GridMapView } from './GridMapView';
import { MessagesPanel } from './MessagesPanel';

type SimulationViewProps = {
  simulation: SimulationDto;
  loading?: boolean;
  error?: string | null;
  onAdvance?: () => void;
  onRewind?: () => void;
  onRestart?: () => void;
};

export function SimulationView({
  simulation,
  loading = false,
  error = null,
  onAdvance,
  onRewind,
  onRestart,
}: SimulationViewProps) {
  return (
    <main className="flex min-h-screen flex-col items-center gap-4 bg-slate-950 px-4 py-8 text-slate-100">
      <header className="text-center">
        <h1 className="text-3xl font-semibold text-emerald-300">
          Airport Cloud Coverage
        </h1>
        <p className="mt-2 text-lg text-slate-300">
          Dia {simulation.currentDay} · {statusLabel(simulation.status)} · mapa{' '}
          {simulation.sideLength}x{simulation.sideLength}
        </p>
      </header>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRewind}
          disabled={loading || !simulation.controls.canRewind}
          className="rounded bg-slate-700 px-4 py-2 disabled:opacity-40"
        >
          Voltar dia
        </button>
        <button
          type="button"
          onClick={onAdvance}
          disabled={loading || !simulation.controls.canAdvance}
          className="rounded bg-emerald-600 px-4 py-2 disabled:opacity-40"
        >
          Avançar dia
        </button>
        <button
          type="button"
          onClick={onRestart}
          disabled={loading || !simulation.controls.canRestart}
          className="rounded border border-slate-500 px-4 py-2 disabled:opacity-40"
        >
          Reiniciar
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-rose-400">
          {error}
        </p>
      ) : null}
      {loading ? <p className="text-sm text-slate-400">Atualizando…</p> : null}

      <MessagesPanel simulation={simulation} />
      <AlertsPanel simulation={simulation} />
      <GridMapView simulation={simulation} />
      <ul className="mt-2 max-w-xl text-sm text-slate-400">
        {simulation.airports.map((a) => (
          <li key={a.name}>
            {a.name} — célula ({a.row}, {a.col})
          </li>
        ))}
        <li>
          Vulcão — célula ({simulation.volcano.row}, {simulation.volcano.col})
        </li>
      </ul>
    </main>
  );
}

function statusLabel(status: SimulationDto['status']): string {
  switch (status) {
    case 'day0':
      return 'Dia 0';
    case 'erupting':
      return 'Em erupção';
    case 'activityEnded':
      return 'Atividade encerrada';
    case 'cleared':
      return 'Céus limpos';
    default:
      return status;
  }
}
