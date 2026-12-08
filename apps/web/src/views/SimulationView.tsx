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
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#0f2f24_0%,_#020617_55%)] px-4 py-6 text-slate-100 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-5">
        <header className="flex flex-col gap-3 border-b border-emerald-900/50 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-500/80">
              Operação
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-emerald-300">
              Airport Cloud Coverage
            </h1>
          </div>
          <div
            className="inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg border border-emerald-800/60 bg-slate-950/70 px-4 py-2"
            aria-live="polite"
          >
            <span className="text-2xl font-semibold tabular-nums text-white">
              Dia {simulation.currentDay}
            </span>
            <span className="text-sm text-slate-300">
              {statusLabel(simulation.status)}
            </span>
            <span className="text-sm text-slate-500">
              mapa {simulation.sideLength}×{simulation.sideLength}
            </span>
          </div>
        </header>

        <section
          aria-label="Controles de tempo"
          className="flex flex-wrap items-center gap-3"
        >
          <button
            type="button"
            onClick={onRewind}
            disabled={loading || !simulation.controls.canRewind}
            className="rounded-md bg-slate-800 px-4 py-2 text-sm font-medium ring-1 ring-slate-600 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Voltar dia
          </button>
          <button
            type="button"
            onClick={onAdvance}
            disabled={loading || !simulation.controls.canAdvance}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-emerald-900/40 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Avançar dia
          </button>
          <button
            type="button"
            onClick={onRestart}
            disabled={loading || !simulation.controls.canRestart}
            className="rounded-md border border-slate-500/80 bg-transparent px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-400 hover:bg-slate-900/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reiniciar
          </button>
          {loading ? (
            <span className="text-sm text-slate-400">Atualizando…</span>
          ) : null}
          {error ? (
            <p role="alert" className="text-sm text-rose-400">
              {error}
            </p>
          ) : null}
        </section>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <section
            aria-label="Mapa geográfico"
            className="overflow-auto rounded-xl border border-slate-700/80 bg-slate-950/50 p-3 shadow-inner shadow-black/40"
          >
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-slate-400">
              Mapa
            </h2>
            <div className="flex justify-center">
              <GridMapView simulation={simulation} />
            </div>
          </section>

          <aside className="flex flex-col gap-4">
            <MessagesPanel simulation={simulation} />
            <AlertsPanel simulation={simulation} />
            <ul className="rounded-lg border border-slate-800 bg-slate-950/40 p-3 text-sm text-slate-400">
              {simulation.airports.map((a) => (
                <li key={a.name} className="py-0.5">
                  {a.name} — ({a.row}, {a.col})
                </li>
              ))}
              <li className="py-0.5">
                Vulcão — ({simulation.volcano.row}, {simulation.volcano.col})
              </li>
            </ul>
          </aside>
        </div>
      </div>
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
