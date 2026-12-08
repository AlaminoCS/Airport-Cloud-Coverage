import type { SimulationDto } from '../infrastructure/api';
import { GridMapView } from './GridMapView';

type SimulationViewProps = {
  simulation: SimulationDto;
};

export function SimulationView({ simulation }: SimulationViewProps) {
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
