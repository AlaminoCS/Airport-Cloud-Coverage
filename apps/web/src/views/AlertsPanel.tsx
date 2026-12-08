import type { AlertDto, SimulationDto } from '../infrastructure/api';

type AlertsPanelProps = {
  simulation: SimulationDto;
};

function isEruptingAlert(
  alert: AlertDto,
): alert is Extract<AlertDto, { daysUntilAffected: number }> {
  return 'daysUntilAffected' in alert;
}

export function AlertsPanel({ simulation }: AlertsPanelProps) {
  if (simulation.status === 'day0' || simulation.alerts.length === 0) {
    return null;
  }

  const title =
    simulation.status === 'erupting'
      ? 'Alerta preventivo'
      : 'Situação dos aeroportos';

  return (
    <section
      aria-label={title}
      className="w-full max-w-xl rounded border border-slate-700 bg-slate-900/80 p-4"
    >
      <h2 className="text-lg font-medium text-amber-300">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm text-slate-200">
        {simulation.alerts.map((alert) => (
          <li key={alert.airport}>
            <span className="font-medium">{alert.airport}</span>
            {': '}
            {formatAlert(alert, simulation.status)}
          </li>
        ))}
      </ul>
    </section>
  );
}

function formatAlert(
  alert: AlertDto,
  status: SimulationDto['status'],
): string {
  if (status === 'erupting' && isEruptingAlert(alert)) {
    if (alert.affected) {
      return 'aeroporto atingido pela nuvem de cinza';
    }
    if (alert.daysUntilAffected === 0) {
      return 'risco imediato (0 dias)';
    }
    return `em risco em ${alert.daysUntilAffected} dia(s)`;
  }

  if ('outcome' in alert) {
    return alert.outcome === 'affected'
      ? 'atingido durante a erupção'
      : 'não atingido';
  }

  return 'sem dados de alerta';
}
